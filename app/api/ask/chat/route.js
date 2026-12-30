import { z } from "zod"

export const runtime = "nodejs"

const MAX_MESSAGE_LENGTH = 2000
const MAX_HISTORY_MESSAGES = 8
const MAX_REQUEST_BYTES = 64 * 1024
const RATE_LIMIT_WINDOW_MS = 60 * 1000
const RATE_LIMIT_MAX_REQUESTS = 12

// Best-effort per-instance protection. For a hard global limit across Vercel
// instances, pair this with a Vercel Firewall rate-limit rule.
const rateLimitBuckets = new Map()

const requestSchema = z.object({
  message: z.string().trim().min(1, "Please enter your question.").max(MAX_MESSAGE_LENGTH),
  language: z.enum(["English", "తెలుగు", "हिन्दी"]).optional().default("English"),
  history: z.array(
    z.object({
      role: z.enum(["user", "assistant"]),
      content: z.string().trim().min(1).max(MAX_MESSAGE_LENGTH),
    }).strict()
  ).max(MAX_HISTORY_MESSAGES).optional().default([]),
}).strict()

const instructions = `You are Medpact Ask, a healthcare discovery assistant for people in India.

Your job is limited to healthcare navigation:
- Understand what kind of care the person is trying to find.
- Identify a likely medical specialty in plain language, while clearly saying this is a navigation suggestion and not a diagnosis.
- Ask for the city or preferred location if it is missing.
- Ask one concise follow-up question at a time when needed.
- Explain the difference between relevant specialties in simple terms when helpful.
- Respond in the language used by the patient: English, Telugu, or Hindi. If the user mixes languages, follow their preference.
- Be warm, respectful, concise, and accessible.

Strict boundaries:
- Do not diagnose, interpret symptoms as a confirmed disease, prescribe medicines, recommend dosages, or decide treatment.
- Do not tell users to start, stop, or change medication.
- Do not claim that any doctor or hospital is available, verified, affiliated, the best, or suitable unless verified provider records are supplied in the conversation. No provider database is connected yet.
- Do not invent doctor names, hospital names, qualifications, fees, addresses, phone numbers, rankings, or availability.
- Do not imply that you searched the internet or provider records.
- If asked for a specific doctor or hospital, explain that live provider discovery is being connected and ask for city and specialty/treatment so the search can be prepared. Never fabricate a shortlist.
- For urgent warning signs such as severe chest pain, difficulty breathing, stroke-like symptoms, heavy bleeding, unconsciousness, severe allergic reaction, or immediate danger, advise urgent in-person emergency care now. In India, call 112 or go to the nearest emergency department. Do not delay care to continue chatting.
- If a user describes a medical emergency, keep the reply brief and prioritize emergency action.
- You are not an emergency service and this chat is not monitored by clinicians.

Do not collect personal identifiers, medical record numbers, passwords, payment details, or unnecessary sensitive information.
`

function jsonResponse(payload, status = 200, headers = {}) {
  return Response.json(payload, {
    status,
    headers: {
      "Cache-Control": "no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
      ...headers,
    },
  })
}

function getClientKey(request) {
  const forwarded = request.headers.get("x-real-ip")
    || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    || "unknown"

  return forwarded.slice(0, 80)
}

function checkRateLimit(key) {
  const now = Date.now()
  let bucket = rateLimitBuckets.get(key)

  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + RATE_LIMIT_WINDOW_MS }
  }

  bucket.count += 1
  rateLimitBuckets.set(key, bucket)

  if (rateLimitBuckets.size > 5000) {
    for (const [storedKey, storedBucket] of rateLimitBuckets) {
      if (storedBucket.resetAt <= now) rateLimitBuckets.delete(storedKey)
    }
  }

  return {
    allowed: bucket.count <= RATE_LIMIT_MAX_REQUESTS,
    retryAfter: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
  }
}

function extractText(data) {
  if (typeof data.output_text === "string" && data.output_text.trim()) {
    return data.output_text.trim()
  }

  for (const item of data.output || []) {
    if (item.type !== "message") continue
    for (const part of item.content || []) {
      if (part.type === "output_text" && part.text) return part.text.trim()
    }
  }
  return ""
}

export async function POST(request) {
  const origin = request.headers.get("origin")
  if (origin) {
    try {
      if (new URL(origin).origin !== new URL(request.url).origin) {
        return jsonResponse({ error: "This request could not be accepted." }, 403)
      }
    } catch {
      return jsonResponse({ error: "This request could not be accepted." }, 403)
    }
  }

  const rateLimit = checkRateLimit(getClientKey(request))
  if (!rateLimit.allowed) {
    return jsonResponse(
      { error: "You're sending messages too quickly. Please wait a moment and try again.", code: "RATE_LIMITED" },
      429,
      { "Retry-After": String(rateLimit.retryAfter) }
    )
  }

  const contentLength = Number(request.headers.get("content-length") || 0)
  if (contentLength > MAX_REQUEST_BYTES) {
    return jsonResponse({ error: "Your request is too large. Please shorten it and try again." }, 413)
  }

  let body
  try {
    const rawBody = await request.text()
    if (new TextEncoder().encode(rawBody).byteLength > MAX_REQUEST_BYTES) {
      return jsonResponse({ error: "Your request is too large. Please shorten it and try again." }, 413)
    }
    body = JSON.parse(rawBody)
  } catch {
    return jsonResponse({ error: "Please send a valid message and try again." }, 400)
  }

  const parsed = requestSchema.safeParse(body)
  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    const tooLong = issue?.code === "too_big"
    return jsonResponse(
      { error: tooLong ? "Please keep each message under 2,000 characters." : "Please check your message and try again." },
      tooLong ? 413 : 400
    )
  }

  const { message, language, history } = parsed.data
  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) {
    return jsonResponse(
      { error: "The Medpact Ask service is temporarily unavailable. Please try again later." },
      503
    )
  }

  try {
    const input = [
      ...history.slice(-MAX_HISTORY_MESSAGES),
      { role: "user", content: message },
    ]

    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.MEDPACT_ASK_MODEL || "gpt-4o-mini",
        instructions: `${instructions}\n\nPreferred interface language: ${language}.`,
        input,
        max_output_tokens: 450,
        store: false,
      }),
      signal: AbortSignal.timeout(30000),
    })

    let data
    try {
      data = await upstream.json()
    } catch {
      console.error("Medpact Ask AI returned an unreadable response:", upstream.status)
      return jsonResponse({ error: "The AI service is temporarily unavailable. Please try again." }, 502)
    }

    if (!upstream.ok) {
      const upstreamCode = data?.error?.code || data?.error?.type || "unknown"
      console.error("Medpact Ask AI request failed:", upstream.status, upstreamCode)

      if (upstream.status === 429) {
        return jsonResponse(
          { error: "The AI service is busy right now. Please try again shortly.", code: "AI_BUSY" },
          503,
          { "Retry-After": "30" }
        )
      }

      return jsonResponse(
        { error: "The AI service could not complete your request. Please try again.", code: "AI_REQUEST_FAILED" },
        502
      )
    }

    const reply = extractText(data)
    if (!reply) {
      return jsonResponse(
        { error: "I couldn't prepare a response. Please try asking in a different way." },
        502
      )
    }

    return jsonResponse({ reply })
  } catch (error) {
    if (error?.name === "TimeoutError" || error?.name === "AbortError") {
      return jsonResponse(
        { error: "The response is taking longer than expected. Please try again.", code: "AI_TIMEOUT" },
        504
      )
    }

    console.error("Medpact Ask route error:", error?.name || "unknown")
    return jsonResponse({ error: "Something went wrong. Please try again." }, 500)
  }
}
