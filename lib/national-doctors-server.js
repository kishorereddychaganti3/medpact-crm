import "server-only"

import { getAdminSupabase, getRequestSession } from "./outreach-server"

export function getNationalDoctorContext(request) {
  let session = null

  try {
    session = getRequestSession(request)
  } catch {
    session = null
  }

  if (!session) {
    return {
      response: Response.json(
        { success: false, error: "Your Medpact session has expired. Please sign in again." },
        { status: 401 }
      )
    }
  }

  try {
    return { session, supabase: getAdminSupabase() }
  } catch (error) {
    console.error("National Doctor Database configuration error:", error)
    return {
      response: Response.json(
        { success: false, error: "National Doctor Database server configuration is incomplete." },
        { status: 503 }
      )
    }
  }
}

export function safeText(value, maxLength = 500) {
  return String(value ?? "").trim().slice(0, maxLength)
}

export function jsonFailure(message, status = 400) {
  return Response.json({ success: false, error: message }, { status })
}
