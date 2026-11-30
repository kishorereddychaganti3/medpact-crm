export const runtime = "nodejs"

const MAX_MESSAGE_LENGTH = 2000
const MAX_HISTORY_MESSAGES = 8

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
  try {
    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) {
      return Response.json(
        { error: "The Medpact Ask AI service is not configured yet. Please try again later." },
        { status: 503 }
      )
    }

    const body = await request.json()
    const message = typeof body.message === "string" ? body.message.trim() : ""
    const language = ["English", "తెలుగు", "हिन्दी"].includes(body.language)
      ? body.language
      : "English"

    if (!message) {
      return Response.json({ error: "Please enter your question." }, { status: 400 })
    }

    if (message.length > MAX_MESSAGE_LENGTH) {
      return Response.json(
        { error: "Please keep your message under 2,000 characters." },
        { status: 413 }
      )
    }

    const history = Array.isArray(body.history)
      ? body.history
          .filter((item) =>
            item &&
            ["user", "assistant"].includes(item.role) &&
            typeof item.content === "string"
          )
          .slice(-MAX_HISTORY_MESSAGES)
          .map((item) => ({
            role: item.role,
            content: item.content.slice(0, MAX_MESSAGE_LENGTH)
          }))
      : []

    const input = [
      ...history,
      { role: "user", content: message }
    ]

    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: process.env.MEDPACT_ASK_MODEL || "gpt-4o-mini",
        instructions: `${instructions}\n\nPreferred interface language: ${language}.`,
        input,
        max_output_tokens: 450,
        store: false
      }),
      signal: AbortSignal.timeout(30000)
    })

    const data = await upstream.json()

    if (!upstream.ok) {
      const upstreamCode = data?.error?.code || data?.error?.type || "unknown"
      console.error("Medpact Ask AI request failed:", upstream.status, upstreamCode)

      let error = "The AI service could not process your request. Please try again."
      let code = "AI_REQUEST_FAILED"

      if (upstream.status === 401 || upstream.status === 403) {
        error = "The AI service rejected its API key. Please ask the site administrator to check the OPENAI_API_KEY setting in Vercel."
        code = "AI_KEY_REJECTED"
      } else if (upstream.status === 429) {
        error = "The AI service has reached its usage limit or needs billing attention. Please try again later."
        code = "AI_QUOTA_OR_RATE_LIMIT"
      } else if (upstream.status === 404) {
        error = "The configured AI model was not found. Please ask the site administrator to check the Medpact Ask model setting."
        code = "AI_MODEL_NOT_FOUND"
      }

      return Response.json({ error, code }, { status: 502 })
    }

    const reply = extractText(data)
    if (!reply) {
      return Response.json(
        { error: "I couldn't prepare a response. Please try asking in a different way." },
        { status: 502 }
      )
    }

    return Response.json({ reply })
  } catch (error) {
    console.error("Medpact Ask route error:", error?.name || "unknown")
    return Response.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    )
  }
}
