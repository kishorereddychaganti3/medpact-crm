import { getStudioSupabase, requireStudioAuth, sameOriginRequest } from "../../../../../lib/ask-content-studio-auth"
export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const maxDuration = 60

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
- Search for current evidence and cite sources from authoritative health agencies, government bodies and peer-reviewed literature. Return source URLs in the JSON where possible. Do not invent statistics, study names, source titles, citations or URLs.
- Flag topics that need clinician review, changing guidance, or local/regional fact-checking.
- Use accessible, culturally relevant India context without stereotyping.
- Avoid fear-based or sensational hooks.
- Topic titles and briefs must be in ${language}; keep the JSON keys in English.`

    const researchModel = process.env.MEDPACT_CONTENT_RESEARCH_MODEL || "gpt-6.3-astra"
    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      body: JSON.stringify({
        model: researchModel,
        tools: [{ type: "web_search", search_context_size: "medium", filters: { allowed_domains: ["who.int", "mohfw.gov.in", "icmr.gov.in", "medlineplus.gov", "nhs.uk", "cdc.gov", "pubmed.ncbi.nlm.nih.gov", "nha.gov.in", "aiims.edu"] } }],
        tool_choice: "required",
        max_tool_calls: 4,
        instructions: "Return a valid JSON object only. Never invent medical evidence or citations.",
        input: prompt,
        // Responses web_search is incompatible with JSON mode. Require JSON in
        // the prompt and parse/validate the returned text below instead.
        max_output_tokens: 2200,
        store: false
      }),
      signal: AbortSignal.timeout(55000)
    })
    const data = await upstream.json()
    if (!upstream.ok) {
      const apiError = data?.error || {}
      // Keep the diagnostic useful without ever logging API keys or request content.
      console.error("Content topic research OpenAI rejection:", JSON.stringify({
        status: upstream.status,
        code: apiError.code || null,
        type: apiError.type || null,
        param: apiError.param || null,
        message: typeof apiError.message === "string" ? apiError.message.slice(0, 700) : null,
        model: researchModel
      }))
      const diagnostic = typeof apiError.message === "string" ? apiError.message.slice(0, 500) : ""
      return Response.json({
        success: false,
        error: diagnostic || "OpenAI rejected the topic research request. Check the server logs for the API error code.",
        code: apiError.code || "openai_request_rejected"
      }, { status: 502 })
    }
    let parsed
    try { parsed = JSON.parse(extractText(data)) } catch { throw new Error("The AI returned an unreadable topic list.") }
    if (!Array.isArray(parsed.topics) || !parsed.topics.length) throw new Error("No topic suggestions were returned.")

    const citations = []
    for (const item of data.output || []) {
      for (const part of item.content || []) {
        for (const annotation of part.annotations || []) {
          if (annotation.type === "url_citation" && annotation.url) citations.push({ url: annotation.url, title: annotation.title || annotation.url })
        }
      }
    }
    const verifiedSourceLinks = [...new Map(citations.map(item => [item.url, item])).values()].slice(0, 20)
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
        verification_status: verifiedSourceLinks.length ? "sources_found_needs_clinical_review" : "not_verified"
      },
      source_links: verifiedSourceLinks,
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
