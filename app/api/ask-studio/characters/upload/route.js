import crypto from "node:crypto"
import { getStudioSupabase, requireStudioAuth, sameOriginRequest } from "../../../../../lib/ask-content-studio-auth"
export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const MAX_BYTES = 8 * 1024 * 1024
const TYPES = new Set(["image/png", "image/jpeg", "image/webp"])

export async function POST(request) {
  const auth = requireStudioAuth(request)
  if (auth.error) return auth.error
  if (!sameOriginRequest(request)) return Response.json({ success: false, error: "Request origin could not be verified." }, { status: 403 })
  try {
    const form = await request.formData()
    const file = form.get("file")
    if (!file || typeof file.arrayBuffer !== "function") return Response.json({ success: false, error: "Choose a PNG, JPG or WebP image." }, { status: 400 })
    if (!TYPES.has(file.type)) return Response.json({ success: false, error: "Only PNG, JPG and WebP images are supported." }, { status: 415 })
    if (file.size < 1 || file.size > MAX_BYTES) return Response.json({ success: false, error: "The image must be smaller than 8 MB." }, { status: 413 })

    const extension = file.type === "image/jpeg" ? "jpg" : file.type.split("/")[1]
    const path = `${auth.session.username}/${crypto.randomUUID()}.${extension}`
    const bytes = Buffer.from(await file.arrayBuffer())
    const db = getStudioSupabase()
    const { error } = await db.storage.from("ask-content-characters").upload(path, bytes, {
      contentType: file.type,
      cacheControl: "3600",
      upsert: false
    })
    if (error) throw error
    const { data: signed, error: signError } = await db.storage.from("ask-content-characters").createSignedUrl(path, 60 * 60)
    if (signError) throw signError
    return Response.json({ success: true, path, signedUrl: signed.signedUrl })
  } catch (error) {
    console.error("Character reference upload:", error?.message || "unknown")
    return Response.json({ success: false, error: "Unable to upload the character reference image." }, { status: 500 })
  }
}
