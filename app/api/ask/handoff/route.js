import { z } from "zod"
import { getAskAdminSupabase, getAskUser } from "../../../../lib/ask-server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const schema = z.object({
  sessionId: z.string().uuid(),
  name: z.string().trim().max(120).optional().default(""),
  phone: z.string().trim().min(8).max(20),
  contactMethod: z.enum(["phone", "whatsapp"]).default("phone"),
  city: z.string().trim().min(2).max(120),
  specialty: z.string().trim().max(120).optional().default(""),
  providerType: z.enum(["doctor", "hospital", "doctor_or_hospital"]).default("doctor_or_hospital"),
  summary: z.string().trim().max(1000).optional().default(""),
  consent: z.literal(true)
}).strict()

function safeHtml(value) {
  return String(value || "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char])
}

export async function POST(request) {
  const origin = request.headers.get("origin")
  if (origin) {
    try { if (new URL(origin).origin !== new URL(request.url).origin) return Response.json({ success: false, error: "Request origin could not be verified." }, { status: 403 }) }
    catch { return Response.json({ success: false, error: "Request origin could not be verified." }, { status: 403 }) }
  }
  const user = await getAskUser(request)
  if (!user) return Response.json({ success: false, error: "Please sign in with Google before requesting a callback.", code: "AUTH_REQUIRED" }, { status: 401 })
  let body
  try { body = schema.parse(await request.json()) }
  catch { return Response.json({ success: false, error: "Please check your contact details and consent." }, { status: 400 }) }
  const phone = body.phone.replace(/[\s()-]/g, "")
  if (!/^\+?[0-9]{8,15}$/.test(phone)) return Response.json({ success: false, error: "Please enter a valid phone number." }, { status: 400 })

  try {
    const db = getAskAdminSupabase()
    const { data, error } = await db.from("ask_human_handoffs").insert({
      chat_session_id: body.sessionId,
      user_id: user.id,
      patient_name: body.name || null,
      phone,
      preferred_contact_method: body.contactMethod,
      city: body.city,
      specialty: body.specialty || null,
      provider_type: body.providerType,
      request_summary: body.summary || null,
      consent_to_contact: true
    }).select("id,created_at").single()
    if (error) throw error

    let notificationStatus = "not_configured"
    let notificationError = null
    const apiKey = process.env.RESEND_API_KEY
    if (apiKey) {
      try {
        const email = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", "Idempotency-Key": `medpact-ask-handoff-${data.id}` },
          body: JSON.stringify({
            from: process.env.MEDPACT_ASK_FROM_EMAIL || "Medpact Ask <info@medpact.in>",
            to: [process.env.MEDPACT_ASK_HANDOFF_EMAIL || "info@medpact.in"],
            reply_to: "info@medpact.in",
            subject: `New Medpact Ask callback request — ${body.city}`,
            html: `<h2>New patient coordination request</h2><p><b>Reference:</b> ${safeHtml(data.id)}</p><p><b>Name:</b> ${safeHtml(body.name || "Not provided")}</p><p><b>Phone:</b> ${safeHtml(phone)}</p><p><b>Contact preference:</b> ${safeHtml(body.contactMethod)}</p><p><b>Location:</b> ${safeHtml(body.city)}</p><p><b>Specialty:</b> ${safeHtml(body.specialty || "Not specified")}</p><p><b>Looking for:</b> ${safeHtml(body.providerType)}</p><p><b>Enquiry:</b> ${safeHtml(body.summary || "No additional details")}</p><p>Patient consented to contact.</p>`
          }),
          signal: AbortSignal.timeout(10000)
        })
        if (!email.ok) {
          const details = await email.json().catch(() => ({}))
          throw new Error(details?.message || details?.error || `Email notification returned HTTP ${email.status}`)
        }
        notificationStatus = "sent"
      } catch (error) {
        notificationStatus = "failed"
        notificationError = String(error?.message || "Email notification failed").slice(0, 500)
      }
    }
    await db.from("ask_human_handoffs").update({ notification_status: notificationStatus, notification_error: notificationError }).eq("id", data.id)
    return Response.json({ success: true, reference: data.id, notificationStatus })
  } catch (error) {
    console.error("Ask handoff creation failed:", error?.message || error)
    return Response.json({ success: false, error: "We couldn't submit your request. Please try again." }, { status: 500 })
  }
}
