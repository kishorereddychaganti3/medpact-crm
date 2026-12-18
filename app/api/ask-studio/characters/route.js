import { getStudioSupabase, requireStudioAuth, sameOriginRequest } from "../../../../lib/ask-content-studio-auth"
export const runtime = "nodejs"
export const dynamic = "force-dynamic"

function cleanText(value, max = 1500) { return typeof value === "string" ? value.trim().slice(0, max) : "" }
function validImageUrl(value) {
  if (!value) return true
  try { return new URL(value).protocol === "https:" } catch { return false }
}

export async function GET(request) {
  const auth = requireStudioAuth(request)
  if (auth.error) return auth.error
  try {
    const db = getStudioSupabase()
    const { data, error } = await db.from("ask_content_characters").select("*").order("updated_at", { ascending: false }).limit(100)
    if (error) throw error
    const characters = await Promise.all((data || []).map(async (character) => {
      if (!character.reference_image_path) return character
      const { data: signed } = await db.storage.from("ask-content-characters").createSignedUrl(character.reference_image_path, 60 * 60)
      return { ...character, reference_image_url: signed?.signedUrl || null }
    }))
    return Response.json({ success: true, characters })
  } catch (error) {
    console.error("Content characters GET:", error?.message || "unknown")
    return Response.json({ success: false, error: "Unable to load characters. Check that the Content Studio migration is applied." }, { status: 503 })
  }
}

export async function POST(request) {
  const auth = requireStudioAuth(request)
  if (auth.error) return auth.error
  if (!sameOriginRequest(request)) return Response.json({ success: false, error: "Request origin could not be verified." }, { status: 403 })
  try {
    const body = await request.json()
    const name = cleanText(body.name, 100)
    if (!name) return Response.json({ success: false, error: "Character name is required." }, { status: 400 })
    if (!validImageUrl(body.reference_image_url)) return Response.json({ success: false, error: "Reference image must use a valid HTTPS URL." }, { status: 400 })
    const referencePath = typeof body.reference_image_path === "string" ? body.reference_image_path : null
    if (referencePath && !referencePath.startsWith(`${auth.session.username}/`)) return Response.json({ success: false, error: "Invalid character reference image path." }, { status: 400 })
    const row = {
      name,
      role: cleanText(body.role, 100) || "Health educator",
      description: cleanText(body.description, 2000),
      personality: cleanText(body.personality, 1200),
      appearance: body.appearance && typeof body.appearance === "object" && !Array.isArray(body.appearance) ? body.appearance : {},
      wardrobe: body.wardrobe && typeof body.wardrobe === "object" && !Array.isArray(body.wardrobe) ? body.wardrobe : {},
      speaking_style: cleanText(body.speaking_style, 1200),
      voice_identity: body.voice_identity && typeof body.voice_identity === "object" && !Array.isArray(body.voice_identity) ? body.voice_identity : {},
      reference_image_url: body.reference_image_url || null,
      reference_image_path: referencePath,
      approved_variations: Array.isArray(body.approved_variations) ? body.approved_variations.slice(0, 20) : [],
      status: "draft",
      created_by: auth.session.username
    }
    const { data, error } = await getStudioSupabase().from("ask_content_characters").insert(row).select("*").single()
    if (error) throw error
    return Response.json({ success: true, character: data }, { status: 201 })
  } catch (error) {
    console.error("Content character create:", error?.message || "unknown")
    return Response.json({ success: false, error: "Unable to save this character." }, { status: 500 })
  }
}

export async function PATCH(request) {
  const auth = requireStudioAuth(request)
  if (auth.error) return auth.error
  if (!sameOriginRequest(request)) return Response.json({ success: false, error: "Request origin could not be verified." }, { status: 403 })
  try {
    const body = await request.json()
    if (!body.id) return Response.json({ success: false, error: "Character ID is required." }, { status: 400 })
    if (!validImageUrl(body.reference_image_url)) return Response.json({ success: false, error: "Reference image must use a valid HTTPS URL." }, { status: 400 })
    const referencePath = typeof body.reference_image_path === "string" ? body.reference_image_path : null
    if (referencePath && !referencePath.startsWith(`${auth.session.username}/`)) return Response.json({ success: false, error: "Invalid character reference image path." }, { status: 400 })
    const allowed = ["draft", "approved", "archived"]
    const update = {
      name: cleanText(body.name, 100),
      role: cleanText(body.role, 100),
      description: cleanText(body.description, 2000),
      personality: cleanText(body.personality, 1200),
      appearance: body.appearance && typeof body.appearance === "object" ? body.appearance : {},
      wardrobe: body.wardrobe && typeof body.wardrobe === "object" ? body.wardrobe : {},
      speaking_style: cleanText(body.speaking_style, 1200),
      voice_identity: body.voice_identity && typeof body.voice_identity === "object" ? body.voice_identity : {},
      reference_image_url: body.reference_image_url || null,
      reference_image_path: referencePath,
      approved_variations: Array.isArray(body.approved_variations) ? body.approved_variations.slice(0, 20) : [],
      updated_at: new Date().toISOString()
    }
    if (body.status && allowed.includes(body.status)) update.status = body.status
    if (!update.name) return Response.json({ success: false, error: "Character name is required." }, { status: 400 })
    const { data, error } = await getStudioSupabase().from("ask_content_characters").update(update).eq("id", body.id).select("*").single()
    if (error) throw error
    return Response.json({ success: true, character: data })
  } catch (error) {
    console.error("Content character update:", error?.message || "unknown")
    return Response.json({ success: false, error: "Unable to update this character." }, { status: 500 })
  }
}
