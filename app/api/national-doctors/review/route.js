import { getNationalDoctorContext } from "../../../../lib/national-doctors-server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(request) {
  const context = getNationalDoctorContext(request)
  if (context.response) return context.response

  const { supabase } = context
  const { data, error } = await supabase
    .from("national_doctor_review_queue")
    .select("id,doctor_id,review_type,reason,status,assigned_to,created_at,national_doctors(full_name,primary_specialty,state,city)")
    .in("status", ["pending", "in_review"])
    .order("created_at", { ascending: false })
    .limit(100)

  if (error) {
    console.error("National Doctor review queue error:", error)
    return Response.json({ success: false, error: "Unable to load verification queue." }, { status: 500 })
  }

  return Response.json({ success: true, reviews: data || [] })
}
