import { getNationalDoctorContext } from "../../../../lib/national-doctors-server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(request) {
  const context = getNationalDoctorContext(request)
  if (context.response) return context.response

  const { supabase } = context
  try {
    const [doctors, verified, emails, phones, sources, jobs, review] = await Promise.all([
      supabase.from("national_doctors").select("id", { count: "exact", head: true }),
      supabase.from("national_doctors").select("id", { count: "exact", head: true }).eq("profile_status", "verified"),
      supabase.from("national_doctor_contacts").select("id", { count: "exact", head: true }).eq("contact_type", "professional_email").eq("is_suppressed", false),
      supabase.from("national_doctor_contacts").select("id", { count: "exact", head: true }).eq("contact_type", "professional_phone").eq("is_suppressed", false),
      supabase.from("national_doctor_sources").select("id", { count: "exact", head: true }),
      supabase.from("national_doctor_collection_jobs").select("id,status,job_type,state,speciality,scheduled_at,created_at").order("created_at", { ascending: false }).limit(8),
      supabase.from("national_doctor_review_queue").select("id", { count: "exact", head: true }).eq("status", "pending")
    ])

    for (const result of [doctors, verified, emails, phones, sources, jobs, review]) {
      if (result.error) throw result.error
    }

    return Response.json({
      success: true,
      stats: {
        totalDoctors: doctors.count || 0,
        verifiedProfiles: verified.count || 0,
        professionalEmails: emails.count || 0,
        professionalPhones: phones.count || 0,
        sources: sources.count || 0,
        pendingReviews: review.count || 0
      },
      recentJobs: jobs.data || []
    })
  } catch (error) {
    console.error("National Doctor overview error:", error)
    return Response.json({ success: false, error: "Unable to load National Doctor Database overview." }, { status: 500 })
  }
}
