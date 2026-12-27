import sharp from "sharp"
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

    const png = await sharp(Buffer.from(data.poster_svg))
      .png({ compressionLevel: 9 })
      .toBuffer()

    return new Response(png, {
      headers: {
        "Content-Type": "image/png",
        "Content-Length": String(png.length),
        "Cache-Control": "public, max-age=300, s-maxage=300",
        "X-Content-Type-Options": "nosniff",
      },
    })
  } catch (error) {
    console.error("Public recruitment poster failed:", error.message)
    return new Response("Unable to load poster", { status: 500 })
  }
}
