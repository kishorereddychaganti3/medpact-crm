import { getNationalDoctorContext } from "../../../../lib/national-doctors-server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(request) {
  const context = getNationalDoctorContext(request)
  if (context.response) return context.response

  const { supabase } = context
  const { data, error } = await supabase
    .from("national_doctor_collection_jobs")
    .select("id,source_id,job_type,state,speciality,status,records_found,records_processed,records_rejected,duplicates_found,attempts,scheduled_at,started_at,completed_at,error_message,created_at,national_doctor_sources(source_name)")
    .order("created_at", { ascending: false })
    .limit(100)

  if (error) {
    console.error("National Doctor jobs error:", error)
    return Response.json({ success: false, error: "Unable to load collection jobs." }, { status: 500 })
  }

  return Response.json({ success: true, jobs: data || [] })
}
