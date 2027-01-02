import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { getAdminSupabase } from "../../../../../../lib/outreach-server"
import { getRecruitmentMarketingSession, recruitmentMarketingForbidden } from "../../../../../../lib/recruitment-marketing-auth"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function GET(request, context) {
  if (!getRecruitmentMarketingSession(request)) return recruitmentMarketingForbidden()
  try {
    const { id } = await context.params
    const { data, error } = await getAdminSupabase()
      .from("recruitment_marketing_campaigns")
      .select("poster_svg,poster_image_path,specialty_name,city")
      .eq("id", id)
      .maybeSingle()
    if (error) throw error
    if (!data?.poster_svg) return new Response("Poster not found", { status: 404 })

    // Embed the Medpact logo into the SVG. External image URLs are often blocked
    // when the browser rasterizes an SVG Blob for PNG/JPG downloads.
    const logoBytes = await readFile(join(process.cwd(), "public", "medpact-recruitment-logo.png"))
    const logoDataUri = `data:image/png;base64,${logoBytes.toString("base64")}`
    let posterWithEmbeddedImages = data.poster_svg.replace(
      'href="https://www.medpact.in/medpact-recruitment-logo.png"',
      `href="${logoDataUri}"`
    )

    // Embed the approved doctor photo too. The poster is later rasterized in
    // the browser, where remote image requests can be blocked or not completed.
    if (data.poster_image_path) {
      const imageName = data.poster_image_path.split("/").pop()
      if (!imageName || imageName !== data.poster_image_path.split("/").pop()) {
        throw new Error("Invalid poster image path")
      }
      const imageBytes = await readFile(join(process.cwd(), "public", "poster-doctors", imageName))
      const imageDataUri = `data:image/jpeg;base64,${imageBytes.toString("base64")}`
      const imageHref = `href="https://dashboard.medpact.in${data.poster_image_path}"`
      posterWithEmbeddedImages = posterWithEmbeddedImages.replace(imageHref, `href="${imageDataUri}"`)
    }

    const responsiveSvg = posterWithEmbeddedImages.replace(
      '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1080" height="1350" viewBox="0 0 1080 1350">',
      '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="100%" height="100%" viewBox="0 0 1080 1350" preserveAspectRatio="xMidYMid meet">'
    )

    const wantsDownload = new URL(request.url).searchParams.get("download") === "1"
    const safeName = [data.specialty_name || "medical-specialist", data.city || "india", "medpact-poster"]
      .join("-")
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
    const headers = {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    }
    if (wantsDownload) {
      headers["Content-Disposition"] = `attachment; filename="${safeName}.svg"`
    }

    return new Response(responsiveSvg, { headers })
  } catch (error) {
    console.error("Recruitment poster image failed:", error.message)
    return new Response("Unable to load poster", { status: 500 })
  }
}
