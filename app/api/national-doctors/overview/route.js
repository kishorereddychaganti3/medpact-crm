import { getNationalDoctorContext } from "../../../../lib/national-doctors-server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(request) {
  const context = getNationalDoctorContext(request)
  if (context.response) return context.response

  const { supabase } = context
  try {
    const [doctors, privateDoctors, collegeFaculty, colleges, districts, verified, emails, phones, sources, jobs, review, facilities, facilityContacts] = await Promise.all([
      supabase.from("national_doctors").select("id", { count: "exact", head: true }).is("merged_into_doctor_id", null).neq("profile_status", "suppressed"),
      supabase.from("national_doctors").select("id", { count: "exact", head: true }).eq("recruitment_scope", "private_sector").is("merged_into_doctor_id", null).neq("profile_status", "suppressed"),
      supabase.from("national_doctors").select("id", { count: "exact", head: true }).eq("recruitment_scope", "college_faculty_only").is("merged_into_doctor_id", null).neq("profile_status", "suppressed"),
      supabase.from("national_medical_institutions").select("id", { count: "exact", head: true }).eq("institution_type", "medical_college").eq("college_category", "MBBS / Allopathic"),
      supabase.from("national_district_coverage").select("id", { count: "exact", head: true }),
      supabase.from("national_doctors").select("id", { count: "exact", head: true }).eq("profile_status", "verified").is("merged_into_doctor_id", null),
      supabase.from("national_doctor_contacts").select("id", { count: "exact", head: true }).eq("contact_type", "professional_email").eq("is_suppressed", false),
      supabase.from("national_doctor_contacts").select("id", { count: "exact", head: true }).eq("contact_type", "professional_phone").eq("is_suppressed", false),
      supabase.from("national_doctor_sources").select("id", { count: "exact", head: true }),
      supabase.from("national_doctor_collection_jobs").select("id,status,job_type,state,speciality,scheduled_at,created_at").order("created_at", { ascending: false }).limit(8),
      supabase.from("national_doctor_review_queue").select("id", { count: "exact", head: true }).eq("status", "pending"),
      supabase.from("national_health_facilities").select("id", { count: "exact", head: true }).eq("ownership_type", "private").gte("bed_capacity", 50),
      supabase.from("national_facility_contacts").select("id,national_health_facilities!inner(id)", { count: "exact", head: true }).eq("national_health_facilities.ownership_type", "private").gte("national_health_facilities.bed_capacity", 50)
    ])

    for (const result of [doctors, privateDoctors, collegeFaculty, colleges, districts, verified, emails, phones, sources, jobs, review, facilities, facilityContacts]) {
      if (result.error) throw result.error
    }

    return Response.json({
      success: true,
      stats: {
        totalDoctors: doctors.count || 0,
        privateDoctors: privateDoctors.count || 0,
        collegeFaculty: collegeFaculty.count || 0,
        medicalColleges: colleges.count || 0,
        districtsTracked: districts.count || 0,
        verifiedProfiles: verified.count || 0,
        professionalEmails: emails.count || 0,
        professionalPhones: phones.count || 0,
        sources: sources.count || 0,
        pendingReviews: review.count || 0,
        hospitals: facilities.count || 0,
        hospitalManagementContacts: facilityContacts.count || 0
      },
      recentJobs: jobs.data || []
    })
  } catch (error) {
    console.error("National Doctor overview error:", error)
    return Response.json({ success: false, error: "Unable to load National Doctor Database overview." }, { status: 500 })
  }
}
