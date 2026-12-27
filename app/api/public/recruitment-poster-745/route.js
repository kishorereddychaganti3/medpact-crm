import sharp from "sharp"
import { getAdminSupabase } from "../../../../lib/outreach-server"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

async function embedImage(svg, url) {
  const response = await fetch(url, { cache: "no-store" })
  if (!response.ok) throw new Error("Poster image asset could not be loaded")
  const contentType = response.headers.get("content-type") || "image/jpeg"
  const bytes = Buffer.from(await response.arrayBuffer())
  const dataUri = `data:${contentType};base64,${bytes.toString("base64")}`
  return svg.replaceAll(url, dataUri)
}

export async function GET() {
  try {
    const { data, error } = await getAdminSupabase()
      .from("recruitment_marketing_campaigns")
      .select("poster_svg")
      .eq("requirement_id", 745)
      .maybeSingle()

    if (error) throw error
    if (!data?.poster_svg) return new Response("Poster not found", { status: 404 })

    let svg = data.poster_svg
    const urls = [...new Set([...svg.matchAll(/(?:href|xlink:href)="(https?:\\/\\/[^"]+)"/g)].map(match => match[1]))]
    for (const url of urls) svg = await embedImage(svg, url)

    svg = svg.replaceAll("Arial, sans-serif", "DejaVu Sans, sans-serif")
      .replaceAll("cursive, Arial, sans-serif", "DejaVu Sans, sans-serif")

    const png = await sharp(Buffer.from(svg), { density: 192 })
      .png({ compressionLevel: 9 })
      .toBuffer()

    return new Response(png, {
      headers: {
        "Content-Type": "image/png",
        "Content-Length": String(png.length),
        "Cache-Control": "no-store, max-age=0",
        "X-Content-Type-Options": "nosniff",
      },
    })
  } catch (error) {
    console.error("Public recruitment poster failed:", error.message)
    return new Response("Unable to load poster", { status: 500 })
  }
}
