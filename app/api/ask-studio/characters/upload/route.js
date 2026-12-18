import crypto from "node:crypto"
import { getStudioSupabase, requireStudioAuth, sameOriginRequest } from "../../../../../lib/ask-content-studio-auth"
export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const MAX_BYTES = 4 * 1024 * 1024
const MAX_REQUEST_BYTES = MAX_BYTES + 64 * 1024
const TYPES = new Set(["image/png", "image/jpeg", "image/webp"])

function matchesImageSignature(bytes, mimeType) {
  if (mimeType === "image/png") {
    return bytes.length >= 8 &&
      bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
      bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a
  }
  if (mimeType === "image/jpeg") {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
  }
  if (mimeType === "image/webp") {
    return bytes.length >= 12 &&
      bytes.toString("ascii", 0, 4) === "RIFF" &&
      bytes.toString("ascii", 8, 12) === "WEBP"
  }
  return false
}

export async function POST(request) {
  const auth = requireStudioAuth(request)
  if (auth.error) return auth.error
  if (!sameOriginRequest(request)) return Response.json({ success: false, error: "Request origin could not be verified." }, { status: 403 })

  const contentLength = Number(request.headers.get("content-length") || 0)
  if (contentLength > MAX_REQUEST_BYTES) {
    return Response.json({ success: false, error: "The image must be smaller than 4 MB." }, { status: 413 })
  }

  try {
    const form = await request.formData()
    const file = form.get("file")
    if (!file || typeof file.arrayBuffer !== "function") return Response.json({ success: false, error: "Choose a PNG, JPG or WebP image." }, { status: 400 })
    if (!TYPES.has(file.type)) return Response.json({ success: false, error: "Only PNG, JPG and WebP images are supported." }, { status: 415 })
    if (file.size < 1 || file.size > MAX_BYTES) return Response.json({ success: false, error: "The image must be smaller than 4 MB." }, { status: 413 })

    const bytes = Buffer.from(await file.arrayBuffer())
    if (bytes.length !== file.size || !matchesImageSignature(bytes, file.type)) {
      return Response.json({ success: false, error: "The uploaded file contents do not match a supported image format." }, { status: 415 })
    }

    const extension = file.type === "image/jpeg" ? "jpg" : file.type.split("/")[1]
    const path = `${auth.session.username}/${crypto.randomUUID()}.${extension}`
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
