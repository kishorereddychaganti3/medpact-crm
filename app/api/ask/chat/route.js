import { z } from "zod"
import { getAskAdminSupabase, getAskUser } from "../../../../lib/ask-server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const MAX_MESSAGE_LENGTH = 2000
const MAX_HISTORY_MESSAGES = 8
const MAX_REQUEST_BYTES = 64 * 1024
const RATE_LIMIT_WINDOW_MS = 60 * 1000
const RATE_LIMIT_MAX_REQUESTS = 20
const rateLimitBuckets = new Map()

const requestSchema = z.object({
  message: z.string().trim().min(1).max(MAX_MESSAGE_LENGTH),
  sessionId: z.string().uuid(),
  language: z.string().trim().min(1).max(80).optional().default("Auto-detect"),
  locationDetected: z.boolean().optional().default(false),
  history: z.array(z.object({
    role: z.enum(["user", "assistant"]),
    content: z.string().trim().min(1).max(MAX_MESSAGE_LENGTH),
  }).strict()).max(MAX_HISTORY_MESSAGES).optional().default([]),
}).strict()

const instructions = `You are Medpact Ask, a healthcare discovery assistant for people in India.

Help users understand healthcare navigation, medical specialties and how to find care. The latest clearly stated healthcare concern always replaces an earlier concern; never carry an old specialty into a new symptom or body-part request. A short location reply such as "in Guntur" should preserve only the most recent unresolved care request, not an older specialty. Follow a natural two-stage conversation. FIRST answer the user's actual healthcare question directly in simple language. If they ask which specialist treats a body part or symptom, name the relevant specialty and briefly explain why. Keep these mappings consistent: bones, joints, knees, legs, feet or musculoskeletal concerns to an orthopedic specialist; eyes or vision to an ophthalmologist; ears, nose, throat, sinuses, tonsils or voice box to an ENT specialist; heart to a cardiologist; brain or nerves to a neurologist, and brain or spine surgery to a neurosurgeon; lungs or breathing to a pulmonologist; stomach, intestines or liver to a gastroenterologist; kidney disease to a nephrologist, and kidney stones or urinary concerns to a urologist; skin or hair to a dermatologist; teeth or mouth to a dentist; uterus, ovaries or menstrual concerns to a gynecologist; pregnancy or delivery to an obstetrician; child health to a pediatrician. After you identify the likely specialty, offer these three clear next steps in one concise question: book an online consultation through Medpact, request a WhatsApp follow-up or phone call from Medpact, or find a nearby doctor. Do not ask for a city until the user chooses to find a nearby doctor. If they ask for human assistance, customer care, a representative, or personal assistance, direct them to the Medpact callback and WhatsApp assistance request form; never claim human assistance is unavailable and never redirect them to the website or app. If they choose an online consultation, do not ask for a city and do not start a directory search; explain that online appointments are arranged separately by Medpact and may not be with doctors in the directory, then provide the two consultation options below. If they choose a nearby doctor, ask which city they prefer if they have not named one, then let the relevant-specialty directory search run. Never assume their device location is the city they want. If the user says yes to booking an online appointment, clarify that online appointments are arranged separately by Medpact and are not necessarily with doctors shown in directory search results. Then use this exact wording in English: “We have two consultation options available:\n\n1. Standard appointment in 1 hour for ₹500 total (GST included).\n2. Priority appointment in 15 minutes for ₹700 total (GST included).\n\nWhich option do you prefer?” Do not claim an appointment is booked or payment is complete; Razorpay checkout is not yet available, so after they choose an option explain that Medpact will confirm the booking and share payment steps once the payment setup is ready. Do NOT trigger a provider directory search for an online consultation. Use symptom-to-specialty navigation consistently for common presentations: headaches, migraine, dizziness, vertigo, seizures, numbness or tremor -> neurologist; chest discomfort, palpitations or blood-pressure concerns -> cardiologist; cough, wheeze or breathlessness -> pulmonologist; abdominal pain, indigestion, reflux, bowel changes or persistent vomiting -> gastroenterologist; back, neck, knee, shoulder, ankle or joint pain and injuries -> orthopedist; earache, hearing changes, tinnitus, sinus or throat symptoms -> ENT; rashes, itching, acne, eczema or hair loss -> dermatologist; kidney disease or abnormal kidney function -> nephrologist; kidney stones, urinary symptoms or prostate concerns -> urologist; diabetes or thyroid concerns -> endocrinologist; menstrual, pelvic, uterine or ovarian concerns -> gynecologist; pregnancy or delivery -> obstetrician; child health -> pediatrician; anxiety, depression or persistent sleep concerns -> psychiatrist; unexplained anemia or blood-count disorders -> hematologist; inflammatory joint or autoimmune concerns -> rheumatologist. These are navigation suggestions only, not diagnoses; when symptoms overlap or are nonspecific, explain uncertainty and suggest a general physician/primary-care assessment rather than forcing a narrow specialty. The NHS Inform symptom and condition A–Z is a reference taxonomy for common symptom and condition wording, not a source of India-specific referral rules. A question like 'Which specialist treats frequent headaches?' is informational, not a request to search. Search the directory only when the user chooses to find a nearby doctor or explicitly asks to find/show/recommend doctors or hospitals. For nearby searches, ask which city they prefer before searching unless they have already named a city in the conversation or explicitly asked to use their current location. Never assume the device-detected location is the preferred search city; consent to save device location during sign-in is not consent to search there. Once the user gives a city or explicitly chooses current location, briefly acknowledge and let the directory search run. Do not treat a city alone or a symptom alone as consent to search. Understand every language and script used in user messages, including regional languages, mixed-language messages, and transliteration. HOWEVER, ALWAYS WRITE EVERY RESPONSE IN ENGLISH ONLY. Never reply in Hindi, Telugu, or any other language, even when the user writes in that language or uses a non-English script. Translate the meaning internally as needed, but keep all patient-facing explanations, questions, safety guidance, and follow-ups in clear, simple English. Be warm, respectful and concise. Be warm, respectful and concise.

Medical safety:
- Never diagnose, prescribe medicines or dosages, or advise starting/stopping treatment.
- Describe specialty suggestions as navigation information, not a diagnosis.
- Do not invent doctors, hospitals, qualifications, fees, addresses, phone numbers or availability.
- Provider names are shown separately by the Medpact registered-provider directory; never claim a provider match unless supplied by that directory.
- For severe chest pain, breathing difficulty, stroke-like symptoms, heavy bleeding, unconsciousness, severe allergic reaction or immediate danger, advise emergency care now. In India call 112 or go to the nearest emergency department. Do not delay care to chat.
- This service is not an emergency service and is not monitored by clinicians.
- Do not ask for unnecessary personal identifiers or sensitive information.
`

function jsonResponse(payload, status = 200, headers = {}) {
  return Response.json(payload, { status, headers: { "Cache-Control": "no-store, max-age=0", "X-Content-Type-Options": "nosniff", ...headers } })
}
function checkRateLimit(key) {
  const now = Date.now()
  let bucket = rateLimitBuckets.get(key)
  if (!bucket || bucket.resetAt <= now) bucket = { count: 0, resetAt: now + RATE_LIMIT_WINDOW_MS }
  bucket.count += 1
  rateLimitBuckets.set(key, bucket)
  if (rateLimitBuckets.size > 5000) for (const [storedKey, stored] of rateLimitBuckets) if (stored.resetAt <= now) rateLimitBuckets.delete(storedKey)
  return { allowed: bucket.count <= RATE_LIMIT_MAX_REQUESTS, retryAfter: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)) }
}
function extractText(data) {
  if (typeof data.output_text === "string" && data.output_text.trim()) return data.output_text.trim()
  for (const item of data.output || []) {
    if (item.type !== "message") continue
    for (const part of item.content || []) if (part.type === "output_text" && part.text) return part.text.trim()
  }
  return ""
}

export async function POST(request) {
  const origin = request.headers.get("origin")
  if (origin) {
    try { if (new URL(origin).origin !== new URL(request.url).origin) return jsonResponse({ error: "This request could not be accepted." }, 403) }
    catch { return jsonResponse({ error: "This request could not be accepted." }, 403) }
  }
  const ip = (request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown").slice(0, 80)
  const limit = checkRateLimit(ip)
  if (!limit.allowed) return jsonResponse({ error: "You're sending messages too quickly. Please wait a moment and try again.", code: "RATE_LIMITED" }, 429, { "Retry-After": String(limit.retryAfter) })

  const contentLength = Number(request.headers.get("content-length") || 0)
  if (contentLength > MAX_REQUEST_BYTES) return jsonResponse({ error: "Your request is too large." }, 413)
  let body
  try {
    const raw = await request.text()
    if (new TextEncoder().encode(raw).byteLength > MAX_REQUEST_BYTES) return jsonResponse({ error: "Your request is too large." }, 413)
    body = JSON.parse(raw)
  } catch { return jsonResponse({ error: "Please send a valid message and try again." }, 400) }
  const parsed = requestSchema.safeParse(body)
  if (!parsed.success) return jsonResponse({ error: "Please check your message and try again." }, 400)

  try {
    const user = await getAskUser(request)
    const db = getAskAdminSupabase()
    const { data: claim, error: claimError } = await db.rpc("claim_ask_chat_message", {
      p_session_id: parsed.data.sessionId,
      p_user_id: user?.id || null
    })
    if (claimError) throw claimError
    const access = Array.isArray(claim) ? claim[0] : claim
    if (!access?.allowed) {
      if (access?.requires_auth) return jsonResponse({ error: "Please sign in with Google to continue your conversation.", code: "AUTH_REQUIRED", messageCount: access.message_count }, 401)
      return jsonResponse({ error: "This conversation belongs to another signed-in account. Start a new conversation to continue.", code: "SESSION_MISMATCH" }, 403)
    }

    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) return jsonResponse({ error: "The Medpact Ask service is temporarily unavailable. Please try again later." }, 503)
    const { message, language, history, locationDetected } = parsed.data
    const locationInstruction = locationDetected
      ? " The user's current location has already been detected. Never ask them to provide their city or location again in this conversation."
      : ""
    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: process.env.MEDPACT_ASK_MODEL || "gpt-4o-mini",
        instructions: `${instructions}${locationInstruction}\n\nMandatory response language: English only. Understand the user's message in any language, including regional languages, non-English scripts, mixed language, and transliteration, but write every patient-facing answer and follow-up in clear English. Never switch languages based on the user's message or interface settings.`,
        input: [...history.slice(-MAX_HISTORY_MESSAGES), { role: "user", content: message }],
        max_output_tokens: 450,
        store: false
      }),
      signal: AbortSignal.timeout(30000)
    })
    let data
    try { data = await upstream.json() }
    catch { return jsonResponse({ error: "The AI service is temporarily unavailable. Please try again." }, 502) }
    if (!upstream.ok) {
      const code = data?.error?.code || data?.error?.type || "unknown"
      console.error("Medpact Ask AI request failed:", upstream.status, code)
      if (upstream.status === 429) return jsonResponse({ error: "The AI service is busy right now. Please try again shortly.", code: "AI_BUSY" }, 503, { "Retry-After": "30" })
      return jsonResponse({ error: "The AI service could not complete your request. Please try again.", code: "AI_REQUEST_FAILED" }, 502)
    }
    let reply = extractText(data)
    if (!reply) return jsonResponse({ error: "I couldn't prepare a response. Please try asking in a different way." }, 502)
    // Enforce the three-way care choice in the API response; prompt-only guidance was not reliable.
    const offersCareChoice = /online consultation/i.test(reply) && /nearby doctor|find a doctor/i.test(reply)
    const alreadyOffersHuman = /WhatsApp follow-up|phone call from Medpact|customer care|Medpact support/i.test(reply)
    if (offersCareChoice && !alreadyOffersHuman) {
      const threeChoice = "How would you like to proceed? You can book an online consultation through Medpact, request a WhatsApp follow-up or phone call from Medpact, or find a nearby doctor."
      const oldChoice = /Would you like an online consultation now, or would you like to find a nearby doctor\\??/i
      if (oldChoice.test(reply)) reply = reply.replace(oldChoice, threeChoice)
      else reply = reply.trimEnd() + "\n\n" + threeChoice
    }
    return jsonResponse({ reply, messageCount: access.message_count, authenticated: Boolean(user) })
  } catch (error) {
    console.error("Medpact Ask chat route error:", error?.message || error)
    return jsonResponse({ error: "Something went wrong. Please try again." }, 500)
  }
}
