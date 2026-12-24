import { getNationalDoctorContext } from "../../../../lib/national-doctors-server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(request) {
  const context = getNationalDoctorContext(request)
  if (context.response) return context.response

  const { supabase } = context
  const params = new URL(request.url).searchParams
  const page = Math.max(1, Number.parseInt(params.get("page") || "1", 10) || 1)
  const pageSize = Math.min(100, Math.max(10, Number.parseInt(params.get("pageSize") || "25", 10) || 25))
  const status = params.get("status") || ""
  const reviewType = params.get("reviewType") || ""
  const search = params.get("search") || ""
  let query = supabase
    .from("national_doctor_review_queue")
    .from("national_doctor_review_queue")
    .select("id,doctor_id,review_type,reason,status,assigned_to,created_at,national_doctors(full_name,primary_specialty,state,city)", { count: "exact" })
  if (status) query = query.eq("status", status)
  if (reviewType) query = query.eq("review_type", reviewType)
  if (search) query = query.ilike("reason", `%${search}%`)
  const { data, error, count } = await query.order("created_at", { ascending: false }).range((page - 1) * pageSize, page * pageSize - 1)

  if (error) {
    console.error("National Doctor review queue error:", error)
    return Response.json({ success: false, error: "Unable to load verification queue." }, { status: 500 })
  }

  return Response.json({ success: true, reviews: data || [], total: count || 0, page, pageSize })
}
