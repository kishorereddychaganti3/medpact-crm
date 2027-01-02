import { getNationalDoctorContext } from "../../../../../lib/national-doctors-server"
import { GET as getNearbyDoctors } from "../nearby-doctors/route"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const MAX_TEMPLATE_TEXT = 700

function clean(value, maxLength = 180) {
  return String(value ?? "").replace(/[\r\n\t]+/g, " ").replace(/\s{2,}/g, " ").trim().slice(0, maxLength)
}

function phoneForMessage(value) {
  const digits = String(value ?? "").replace(/\D/g, "")
  if (digits.length === 10) return `91${digits}`
  if (digits.length === 12 && digits.startsWith("91")) return digits
  if (digits.length > 10 && digits.length <= 15) return digits
  return ""
}

function formatCandidate(doctor) {
  const phone = phoneForMessage(doctor.phones?.[0])
  const place = [doctor.current_city, doctor.current_state].filter(Boolean).join(", ") || "location not recorded"
  const experience = doctor.experience_years == null ? "experience not recorded" : `${doctor.experience_years} yrs`
  const availability = doctor.source === "crm" ? clean(doctor.availability || "Unknown", 50) : "availability unverified"
  const source = doctor.source === "crm" ? "CRM" : "National"
  return `${clean(doctor.name, 100)} | ${source} | ${clean(doctor.specialty, 80)} | ${place} | ${experience} | ${availability} | ${phone || "no published phone"}`
}

function splitIntoPages(lines, maxLength = MAX_TEMPLATE_TEXT) {
  const pages = []
  let page = ""
  for (const line of lines) {
    const next = page ? `${page}\n${line}` : line
    if (next.length > maxLength && page) {
      pages.push(page)
      page = line.slice(0, maxLength)
    } else {
      page = next
    }
  }
  if (page) pages.push(page)
  return pages
}

async function sendTemplateMessage(to, text) {
  const token = process.env.WHATSAPP_CLOUD_API_ACCESS_TOKEN
  const phoneNumberId = process.env.WHATSAPP_CLOUD_API_PHONE_NUMBER_ID
  const version = process.env.WHATSAPP_GRAPH_API_VERSION
  const templateName = process.env.WHATSAPP_REQUIREMENT_ALERT_TEMPLATE
  const language = process.env.WHATSAPP_REQUIREMENT_ALERT_LANGUAGE || "en_US"
  if (!token || !phoneNumberId || !/^v\d+\.\d+$/.test(version || "") || !templateName) {
    throw new Error("WhatsApp Cloud API sender and approved requirement alert template are not configured.")
  }

  const response = await fetch(`https://graph.facebook.com/${version}/${phoneNumberId}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to,
      type: "template",
      template: {
        name: templateName,
        language: { code: language },
        components: [{
          type: "body",
          parameters: [{ type: "text", text }]
        }]
      }
    }),
    signal: AbortSignal.timeout(15000),
    cache: "no-store"
  })
  const result = await response.json().catch(() => ({}))
  if (!response.ok) {
    const message = clean(result?.error?.message || "WhatsApp message request failed.", 300)
    throw new Error(message)
  }
  return result
}

export async function POST(request, { params }) {
  const context = getNationalDoctorContext(request)
  if (context.response) return context.response
  const { id } = await params
  const requirementId = Number(id)
  if (!Number.isInteger(requirementId) || requirementId <= 0) {
    return Response.json({ success: false, error: "Invalid requirement." }, { status: 400 })
  }

  const recipient = phoneForMessage(process.env.WHATSAPP_REQUIREMENT_ALERT_TO)
  if (!recipient) {
    return Response.json({ success: false, error: "The WhatsApp alert recipient is not configured." }, { status: 503 })
  }

  try {
    const originalUrl = new URL(request.url)
    originalUrl.pathname = `/api/requirements/${requirementId}/nearby-doctors`
    originalUrl.search = "?radius=100"
    const nearbyResponse = await getNearbyDoctors(new Request(originalUrl, { headers: request.headers }), {
      params: Promise.resolve({ id: String(requirementId) })
    })
    const nearby = await nearbyResponse.json()
    if (!nearbyResponse.ok || !nearby.success) {
      return Response.json({ success: false, error: "Could not build the doctor list for this requirement." }, { status: 502 })
    }

    const groups = nearby.groups || {}
    const candidates = [
      ...(groups.nearby || []),
      ...(groups.relocation || []),
      ...(groups.nationwide || []),
      ...(groups.locationUnknown || [])
    ].filter(doctor =>
      Boolean(phoneForMessage(doctor.phones?.[0])) &&
      (doctor.source === "national" || String(doctor.availability || "").toLowerCase() === "available")
    )

    const heading = `Medpact doctor matches | Requirement #${requirementId} | ${clean(nearby.requirement?.specialty || "Specialty", 80)} | ${clean([nearby.requirement?.city, nearby.requirement?.state].filter(Boolean).join(", ") || "Location not recorded", 100)}`
    const listLines = candidates.length
      ? candidates.map(formatCandidate)
      : ["No suitable doctors found in the CRM or national database."]
    const pages = splitIntoPages(listLines)
    const messages = pages.map((page, index) => {
      const pageLabel = pages.length > 1 ? ` (${index + 1}/${pages.length})` : ""
      return `${heading}${pageLabel}\n${page}`
    })

    for (const message of messages) await sendTemplateMessage(recipient, message)
    return Response.json({ success: true, candidateCount: candidates.length, messageCount: messages.length })
  } catch (error) {
    console.error("Requirement doctor WhatsApp alert failed:", error?.message || error)
    const message = error?.message === "WhatsApp Cloud API sender and approved requirement alert template are not configured."
      ? error.message
      : "Unable to send the doctor list to WhatsApp."
    return Response.json({ success: false, error: message }, { status: 502 })
  }
}

