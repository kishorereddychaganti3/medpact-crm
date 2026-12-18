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
    const category = typeof body.category === "string" ? body.category.trim().slice(0, 100) : "General health"
    const audience = typeof body.audience === "string" ? body.audience.trim().slice(0, 160) : "General public in India"
    const language = ["English", "Telugu", "Hindi"].includes(body.language) ? body.language : "English"
    const format = ["Reel", "Short video", "Carousel", "FAQ"].includes(body.format) ? body.format : "Reel"
    const count = Math.min(8, Math.max(3, Number(body.count) || 5))
    if (!process.env.OPENAI_API_KEY) return Response.json({ success: false, error: "OPENAI_API_KEY is not configured." }, { status: 503 })

    const prompt = `You are a healthcare content strategist for Medpact in India. Suggest ${count} original, responsible patient-education content topics.
Category: ${category}
Audience: ${audience}
Preferred language: ${language}
Content format: ${format}

Return JSON only: {"topics":[{"title":"...","brief":"...","audience_angle":"...","key_points":["..."],"questions_to_answer":["..."],"risk_notes":"...","source_types_to_verify":["..."]}]}
Rules:
- Focus on general health literacy, prevention, navigating care, screening awareness, patient questions and understanding common procedures.
- Do not diagnose, prescribe, recommend medicine/dosages, promise outcomes or provide individualized treatment advice.
- Do not invent statistics, study names, source titles, citations or URLs. Give source TYPES to verify (for example WHO, MoHFW, ICMR, NHS, MedlinePlus, peer-reviewed guidelines), not fabricated links.
- Flag topics that need clinician review, changing guidance, or local/regional fact-checking.
- Use accessible, culturally relevant India context without stereotyping.
- Avoid fear-based or sensational hooks.
- Topic titles and briefs must be in ${language}; keep the JSON keys in English.`

    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      body: JSON.stringify({
        model: process.env.MEDPACT_CONTENT_MODEL || process.env.MEDPACT_ASK_MODEL || "gpt-4o-mini",
        instructions: "Return a valid JSON object only. Never invent medical evidence or citations.",
        input: prompt,
        text: { format: { type: "json_object" } },
        max_output_tokens: 1800,
        store: false
      }),
      signal: AbortSignal.timeout(45000)
    })
    const data = await upstream.json()
    if (!upstream.ok) {
      console.error("Content topic research AI error:", upstream.status, data?.error?.code || "unknown")
      return Response.json({ success: false, error: "AI topic research failed. Please try again." }, { status: 502 })
    }
    let parsed
    try { parsed = JSON.parse(extractText(data)) } catch { throw new Error("The AI returned an unreadable topic list.") }
    if (!Array.isArray(parsed.topics) || !parsed.topics.length) throw new Error("No topic suggestions were returned.")

    const rows = parsed.topics.slice(0, count).map((topic) => ({
      title: String(topic.title || "Untitled topic").slice(0, 220),
      category,
      audience,
      language,
      format,
      brief: String(topic.brief || "").slice(0, 2000),
      research_notes: {
        audience_angle: topic.audience_angle || "",
        key_points: Array.isArray(topic.key_points) ? topic.key_points.slice(0, 8) : [],
        questions_to_answer: Array.isArray(topic.questions_to_answer) ? topic.questions_to_answer.slice(0, 8) : [],
        risk_notes: topic.risk_notes || "",
        source_types_to_verify: Array.isArray(topic.source_types_to_verify) ? topic.source_types_to_verify.slice(0, 8) : [],
        verification_status: "not_verified"
      },
      source_links: [],
      status: "suggested",
      created_by: auth.session.username
    }))
    const { data: saved, error } = await getStudioSupabase().from("ask_content_topics").insert(rows).select("*")
    if (error) throw error
    return Response.json({ success: true, topics: saved || [] }, { status: 201 })
  } catch (error) {
    console.error("Content topic research:", error?.message || "unknown")
    return Response.json({ success: false, error: error?.message || "Unable to research topics." }, { status: 500 })
  }
}
