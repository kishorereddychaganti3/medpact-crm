import { getAdminSupabase } from "../../../../lib/outreach-server"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function GET() {
  try {
    const { data, error } = await getAdminSupabase()
      .from("recruitment_marketing_campaigns")
      .select("poster_svg")
      .eq("requirement_id", 745)
      .maybeSingle()
    if (error) throw error
    if (!data?.poster_svg) return new Response("Poster not found", { status: 404 })
    return new Response(data.poster_svg, {
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Cache-Control": "public, max-age=300, s-maxage=300",
        "X-Content-Type-Options": "nosniff",
      },
    })
  } catch (error) {
    console.error("Public recruitment poster failed:", error.message)
    return new Response("Unable to load poster", { status: 500 })
  }
}
