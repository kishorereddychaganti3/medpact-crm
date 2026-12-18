import { getStudioSupabase, requireStudioAuth, sameOriginRequest } from "../../../../../lib/ask-content-studio-auth"
export const runtime = "nodejs"
export const dynamic = "force-dynamic"


function extractText(data) {
  if (typeof data.output_text === "string" && data.output_text.trim()) return data.output_text.trim()
  for (const item of data.output || []) {
    if (item.type !== "message") continue
    for (const part of item.content || []) if (part.type === "output_text" && part.text) return part.text.trim()
  }
  return ""
}

export async function POST(request) {
  const auth = requireStudioAuth(request)
  if (auth.error) return auth.error
  if (!sameOriginRequest(request)) return Response.json({ success: false, error: "Request origin could not be verified." }, { status: 403 })
  try {
    const body = await request.json()
    const title = String(body.title || "").trim().slice(0, 220)
    const topic = String(body.topic || "").trim().slice(0, 3000)
    const language = ["English", "Telugu", "Hindi"].includes(body.language) ? body.language : "English"
    const format = ["Reel", "Short video", "Carousel", "FAQ"].includes(body.format) ? body.format : "Reel"
    const duration = Math.min(600, Math.max(15, Number(body.duration) || 60))
    const audience = String(body.audience || "General public in India").trim().slice(0, 180)
    const category = String(body.category || "General health").trim().slice(0, 100)
    const sourceNotes = String(body.sourceNotes || "").trim().slice(0, 5000)
    const requestedTopicId = typeof body.topicId === "string" && /^[0-9a-f-]{36}$/i.test(body.topicId) ? body.topicId : null
    const requestedCharacterIds = Array.isArray(body.characterIds) ? [...new Set(body.characterIds.filter(id => typeof id === "string" && /^[0-9a-f-]{36}$/i.test(id)))].slice(0, 5) : []
    let topicId = null
    let inheritedSourceLinks = []
    let savedTopicContext = ""
    if (requestedTopicId) {
      const { data: savedTopic } = await getStudioSupabase().from("ask_content_topics").select("id,title,brief,research_notes,source_links").eq("id", requestedTopicId).maybeSingle()
      if (savedTopic) {
        topicId = savedTopic.id
        savedTopicContext = JSON.stringify({ title: savedTopic.title, brief: savedTopic.brief, research_notes: savedTopic.research_notes })
        inheritedSourceLinks = Array.isArray(savedTopic.source_links) ? savedTopic.source_links : []
      }
    }
    if (!title || !topic) return Response.json({ success: false, error: "Enter a script title and topic brief." }, { status: 400 })
    let cast = []
    if (requestedCharacterIds.length) {
      const { data: selectedCast, error: castError } = await getStudioSupabase().from("ask_content_characters").select("id,name,role,description,personality,appearance,wardrobe,speaking_style,voice_identity,status,approved_variations").in("id", requestedCharacterIds).neq("status", "archived")
      if (castError) throw castError
      cast = selectedCast || []
    }
    const castContext = cast.length ? JSON.stringify(cast.map(character => ({
      name: character.name, role: character.role, personality: character.personality, description: character.description,
      fixed_appearance: character.appearance, fixed_wardrobe: character.wardrobe, speaking_style: character.speaking_style,
      voice_identity: character.voice_identity, approved_variations: character.approved_variations
    }))) : "No recurring characters selected; use scene-appropriate generic characters."
    if (!process.env.OPENAI_API_KEY) return Response.json({ success: false, error: "OPENAI_API_KEY is not configured." }, { status: 503 })

    const prompt = `You are Medpact’s senior short-form healthcare writer, comedy writer and medical-safety editor. Create a production-ready patient-education ${format} script for an Indian audience. The result must feel like an entertaining mini-sitcom, not a lecture or hospital advertisement.
Title: ${title}
Topic brief: ${topic}
Category: ${category}
Audience: ${audience}
Language: ${language}
Target duration: ${duration} seconds
Selected recurring Medpact characters (preserve their identities, faces, hair, signature wardrobe and voice; do not swap traits): ${castContext}
Source material supplied by editor: ${sourceNotes || "None supplied. Do not invent citations or evidence."}\nSaved topic research context: ${savedTopicContext || "No saved research topic linked."}

Return JSON only, with this exact overall structure (you may add speaker and character_name fields to each scene):
{"title":"...","hook":"...","narration":"...","scenes":[{"scene_number":1,"character_name":"...","speaker":"...","visual_direction":"...","narration":"...","on_screen_text":"...","estimated_seconds":5}],"call_to_action":"...","medical_review_notes":"...","source_links":[]}

Clinical safety rules:
- This is general health education and healthcare navigation, not diagnosis or individualized medical advice.
- Never prescribe, recommend, dose, start, stop or change medication.
- Never tell viewers to delay urgent care. Where relevant, include appropriate emergency guidance.
- Do not invent statistics, clinical recommendations, named studies, source titles or URLs.
- If source material is absent or insufficient, keep clinical claims high-level and explicitly list facts that require verification by a qualified clinician in medical_review_notes.
- Use plain, culturally sensitive language suitable for an Indian audience. Avoid fear, guarantees, cure claims and sensationalism.
- The narration, hook, visual directions and on-screen text must all be in ${language}. JSON keys remain English.
- Do not include identifiable patient information or depict a real patient.
- Treat the duration as a real production constraint. For a spoken Reel, target approximately 2.0–2.4 spoken words per second, leaving room for pauses and reactions. Keep the total estimated scene seconds within 10% of the requested duration; do not pad with empty scenes.
- Build a clear mini-story: (1) a funny visual hook in the first 1–3 seconds, (2) a relatable misunderstanding or problem, (3) a simple visual explanation of the health concept, (4) a character-led clarification, and (5) a memorable punchline followed by one responsible takeaway. For very short formats, combine beats rather than omit the takeaway.
- Use specific, natural dialogue that sounds like real Indian people speaking. Give each selected character a distinct voice and comic role; avoid generic filler, repeated reassurance, forced slang, and jokes that depend only on someone shouting or panicking.
- Include at least two genuinely visual comedy beats where the format and topic allow it (for example, a comic reaction, prop, misunderstanding or visual reveal). Keep humour affectionate and never mock patients, symptoms, disability, age, body size, or medical conditions. Never make warning signs seem harmless.
- Make every scene production-ready: identify which named character is visible, what they do, their expression/gesture, camera framing or movement, relevant props, and readable on-screen text. Keep each scene visually achievable; avoid multiple simultaneous locations or complicated action unless essential.
- STRICT SCENE FORMAT: Every scene visual_direction must start with an explicit camera framing label (for example "Wide shot:", "Medium shot:", "Close-up:", or "Over-the-shoulder shot:") and then describe a named character visible action AND facial expression/gesture.
- For lab-result topics, visibly write "FICTIONAL SAMPLE REPORT — NOT A REAL PATIENT" on the report or as on-screen text. Say in dialogue or narration: "An out-of-range result by itself is not a diagnosis." Explicitly name medical history, current medicines/medications, and previous reports/results or trends; do not rely on the vague word "context".
- Medical teaching must answer the topic brief, not merely repeat a disclaimer. Explain the key concept in plain language, distinguish what is known from what needs clinician interpretation, and do not invent causes, thresholds, statistics, test results or universal rules. Avoid vague claims such as “stress or diet can cause odd results” unless the supplied sources specifically support the claim and it is accurately qualified.
- For laboratory-result topics, explicitly cover ALL relevant points rather than compressing them into a vague reassurance: (1) show a fictional report and point to the result, unit and that laboratory’s own reference interval; (2) explain that laboratories and testing methods can use different reference intervals and measurement units, so viewers should not compare numbers without checking units and lab context; (3) explain that an out-of-range result alone does not establish a diagnosis; (4) explain that interpretation may require symptoms, medical history, medicines, previous reports/trends and clinician assessment. Do not fabricate patient values, diagnostic cut-offs, units, reference intervals or claim a particular cause. Any numeric clinical value, measurement unit or reference interval may be used only if that exact information is present in the editor-supplied source material; otherwise use a non-numeric illustrative report label such as “result marked outside this laboratory’s printed interval”. Never invent example numbers for realism. Do not suggest ignoring abnormal results or imply normal results rule out illness. If the requested duration is too short, simplify dialogue but preserve all four points through concise narration and visual labels.
- Include one concise, natural call to action. Do not repeat the call to action in every scene.
- If recurring characters are selected, use only those selected names. Keep their fixed faces, hair, signature wardrobe, role and speaking style consistent. Add a concise identity reminder in visual_direction whenever they appear. Doctors must retain their white medical coats; the nurse retains her approved nursing uniform.
- If no recurring characters are selected, do not invent names or pretend a character is part of the Medpact cast.
- Before returning JSON, silently check: topic coverage, factual restraint, character consistency, humour quality, scene timing, readable text and no contradictory dialogue.`

    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      body: JSON.stringify({
        model: process.env.MEDPACT_CONTENT_MODEL || process.env.MEDPACT_ASK_MODEL || "gpt-4o-mini",
        instructions: "Return valid JSON only. Do not invent medical citations or claims.",
        input: prompt,
        text: { format: { type: "json_object" } },
        max_output_tokens: 3500,
        store: false
      }),
      signal: AbortSignal.timeout(60000)
    })
    const data = await upstream.json()
    if (!upstream.ok) {
      console.error("Content script AI error:", upstream.status, data?.error?.code || "unknown")
      return Response.json({ success: false, error: "AI script generation failed. Please try again." }, { status: 502 })
    }
    let script
    try { script = JSON.parse(extractText(data)) } catch { throw new Error("The AI returned an unreadable script.") }
    if (!script.narration || !Array.isArray(script.scenes)) throw new Error("The generated script is incomplete.")

    // Generation is intentionally permissive during the initial reel-output trial.
    // Keep only basic structural checks above; save the generated scenes as returned.
    const db = getStudioSupabase()
    const row = {
      topic_id: topicId,
      character_id: cast[0]?.id || null,
      character_ids: cast.map(character => character.id),
      title: String(script.title || title).slice(0, 220),
      category,
      language,
      format,
      target_duration_seconds: duration,
      audience,
      hook: String(script.hook || "").slice(0, 1200),
      narration: String(script.narration).slice(0, 20000),
      scenes: script.scenes.slice(0, 40),
      call_to_action: String(script.call_to_action || "").slice(0, 1200),
      medical_review_notes: String(script.medical_review_notes || "Clinical review required before publication.").slice(0, 5000),
      source_links: [...inheritedSourceLinks, ...(Array.isArray(script.source_links) ? script.source_links : [])].filter((item, index, all) => item?.url && all.findIndex(other => other?.url === item.url) === index),
      status: "draft",
      version: 1,
      created_by: auth.session.username,
      updated_by: auth.session.username
    }
    const { data: saved, error } = await db.from("ask_content_scripts").insert(row).select("*").single()
    if (error) throw error
    const { error: versionError } = await db.from("ask_content_script_versions").insert({
      script_id: saved.id, version: 1, snapshot: saved, changed_by: auth.session.username, change_note: "AI-generated first draft"
    })
    if (versionError) console.error("Content script version snapshot failed:", versionError.message)
    return Response.json({ success: true, script: saved }, { status: 201 })
  } catch (error) {
    console.error("Content script generation:", error?.message || "unknown")
    return Response.json({ success: false, error: error?.message || "Unable to generate script." }, { status: 500 })
  }
}
