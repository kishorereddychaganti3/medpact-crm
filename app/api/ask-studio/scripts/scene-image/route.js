import { getStudioSupabase, requireStudioAuth, sameOriginRequest } from "../../../../../lib/ask-content-studio-auth"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const maxDuration = 120

const BUCKET = "ask-content-scenes"
const MAX_REFERENCE_IMAGES = 5

function scenePrompt(script, scene, characters) {
  const cast = characters.map((character) => {
    const appearance = character.appearance || {}
    const wardrobe = character.wardrobe || {}
    return [
      character.name,
      character.description,
      appearance.age_appearance,
      appearance.face,
      appearance.hair,
      appearance.skin_tone,
      wardrobe.clothing,
      wardrobe.colours
    ].filter(Boolean).join("; ")
  }).join("\n")

  return `Create one polished vertical 9:16 visual frame for a Medpact healthcare education Reel.
Story title: ${script.title}
Scene ${scene.scene_number || ""}: ${scene.narration || ""}
Visual direction: ${scene.visual_direction || ""}
Characters and fixed identity/wardrobe details:
${cast || "Use the supplied visual reference as the character identity guide."}

Use the supplied character reference image(s) as strict visual identity references. Preserve each person's face, age appearance, skin tone, hairstyle, body proportions and signature clothing. Do not merge identities or substitute a different person. If a doctor is shown, retain the white medical coat; if Nisha is shown, retain her approved blue/teal nursing uniform. Match the visual medium and art direction of the references.

COMPOSITION IS CRITICAL: Create a full-frame 9:16 vertical storyboard shot, not a portrait photograph. Default camera: medium-wide, eye-level, with the main character shown from waist-up and occupying no more than about 40% of the image height. Leave substantial visible space around the character and show the clinic room, furniture and scene context. If the character is holding an object (such as a blood report), show BOTH hands and the ENTIRE object clearly inside the frame. Keep the complete head, shoulders, elbows, hands and props within the image with generous margins; do not cut off anything important. Do not use a face close-up, headshot, chest-up crop, oversized face or zoomed-in composition. For scenes with more than one character, use a wider shot showing all participants and their interaction. Only use a close-up if the scene description explicitly says close-up. The output must feel like a frame from a polished animated short film, with characters naturally integrated into a detailed Indian clinic environment. Keep characters anatomically natural, expressive and friendly. Props should look believable. The mood is warm, witty and respectful; never make fun of illness or patients. Healthcare setting should look clean and contemporary in India.

Do not render captions, subtitles, logos, watermarks, UI, readable report values, or any extra words. Text will be added separately by the editor. If a blood report is visible, keep it generic and non-identifiable with no fabricated patient details or legible medical numbers. ${scene.on_screen_text ? `The editor will add this text separately: ${scene.on_screen_text}` : ""}`
}

export async function POST(request) {
  const auth = requireStudioAuth(request)
  if (auth.error) return auth.error
  if (!sameOriginRequest(request)) return Response.json({ success: false, error: "Request origin could not be verified." }, { status: 403 })

  try {
    const body = await request.json()
    const scriptId = typeof body.scriptId === "string" ? body.scriptId : ""
    const sceneNumber = Number(body.sceneNumber)
    if (!scriptId || !Number.isInteger(sceneNumber) || sceneNumber < 1) {
      return Response.json({ success: false, error: "A script ID and valid scene number are required." }, { status: 400 })
    }
    if (!process.env.OPENAI_API_KEY) {
      return Response.json({ success: false, error: "OPENAI_API_KEY is not configured." }, { status: 503 })
    }

    const db = getStudioSupabase()
    const { data: script, error: scriptError } = await db.from("ask_content_scripts").select("*").eq("id", scriptId).single()
    if (scriptError || !script) return Response.json({ success: false, error: "Script not found." }, { status: 404 })

    const scenes = Array.isArray(script.scenes) ? [...script.scenes] : []
    const index = scenes.findIndex((scene) => Number(scene.scene_number) === sceneNumber)
    if (index < 0) return Response.json({ success: false, error: "Scene not found in this script." }, { status: 404 })
    const scene = scenes[index]

    const ids = Array.isArray(script.character_ids) ? script.character_ids : (script.character_id ? [script.character_id] : [])
    const { data: castRows, error: castError } = ids.length
      ? await db.from("ask_content_characters").select("id,name,role,description,appearance,wardrobe,reference_image_path,status").in("id", ids)
      : { data: [], error: null }
    if (castError) throw castError

    const sceneText = [scene.character_name, scene.visual_direction, scene.narration].filter(Boolean).join(" ").toLowerCase()
    const relevantCast = (castRows || []).filter((character) =>
      sceneText.includes(String(character.name || "").toLowerCase())
    ).slice(0, MAX_REFERENCE_IMAGES)

    const form = new FormData()
    form.append("model", process.env.MEDPACT_IMAGE_MODEL || "gpt-image-2")
    form.append("prompt", scenePrompt(script, scene, relevantCast))
    form.append("size", "1024x1536")
    form.append("quality", "medium")
    form.append("output_format", "png")

    let referenceCount = 0
    for (const character of relevantCast) {
      if (!character.reference_image_path) continue
      const { data: file, error: downloadError } = await db.storage.from("ask-content-characters").download(character.reference_image_path)
      if (downloadError || !file) {
        console.warn("Character reference unavailable for scene image:", character.name)
        continue
      }
      const bytes = Buffer.from(await file.arrayBuffer())
      const mime = file.type || "image/png"
      const extension = mime.includes("jpeg") ? "jpg" : mime.includes("webp") ? "webp" : "png"
      form.append("image[]", new Blob([bytes], { type: mime }), `${character.name.replace(/[^a-z0-9_-]/gi, "_")}.${extension}`)
      referenceCount += 1
    }

    const endpoint = referenceCount ? "https://api.openai.com/v1/images/edits" : "https://api.openai.com/v1/images/generations"
    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      body: form,
      signal: AbortSignal.timeout(110000)
    })
    const result = await upstream.json()
    if (!upstream.ok) {
      console.error("Scene image generation failed:", upstream.status, result?.error?.code || "unknown")
      const message = result?.error?.message || "Image generation failed. Please try again."
      return Response.json({ success: false, error: message.slice(0, 500) }, { status: 502 })
    }

    const encoded = result?.data?.[0]?.b64_json
    if (!encoded) throw new Error("The image provider returned no image data.")
    const imageBytes = Buffer.from(encoded, "base64")
    if (!imageBytes.length || imageBytes.length > 15 * 1024 * 1024) throw new Error("The generated image was empty or too large.")

    const path = `${auth.session.username}/${script.id}/scene-${sceneNumber}-${Date.now()}.png`
    const { error: uploadError } = await db.storage.from(BUCKET).upload(path, imageBytes, {
      contentType: "image/png",
      cacheControl: "3600",
      upsert: false
    })
    if (uploadError) throw uploadError

    const previousPath = scene.generated_image_path
    scenes[index] = { ...scene, generated_image_path: path, generated_image_url: null, image_status: "generated" }
    const { error: saveError } = await db.from("ask_content_scripts").update({
      scenes,
      updated_by: auth.session.username,
      updated_at: new Date().toISOString()
    }).eq("id", script.id)
    if (saveError) throw saveError

    const { data: signed, error: signError } = await db.storage.from(BUCKET).createSignedUrl(path, 60 * 60)
    if (signError) throw signError

    if (previousPath && previousPath !== path) {
      await db.storage.from(BUCKET).remove([previousPath]).catch(() => {})
    }

    return Response.json({
      success: true,
      scene: { ...scenes[index], generated_image_url: signed.signedUrl },
      reference_images_used: referenceCount
    })
  } catch (error) {
    console.error("Scene image generation:", error?.message || "unknown")
    return Response.json({ success: false, error: error?.message || "Unable to generate this scene image." }, { status: 500 })
  }
}
