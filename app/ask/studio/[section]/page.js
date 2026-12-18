"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"

const languages = ["English", "Telugu", "Hindi"]
const formats = ["Reel", "Short video", "Carousel", "FAQ"]

export default function StudioSectionPage() {
  const routeParams = useParams()
  const [section, setSection] = useState("topics")
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [topics, setTopics] = useState([])
  const [scripts, setScripts] = useState([])
  const [characters, setCharacters] = useState([])
  const [topicForm, setTopicForm] = useState({ category: "General health", audience: "General public in India", language: "English", format: "Reel", count: "5" })
  const [scriptForm, setScriptForm] = useState({ title: "", topic: "", category: "General health", language: "English", format: "Reel", duration: "60", audience: "General public in India", sourceNotes: "", topicId: "", characterIds: [] })
  const [characterForm, setCharacterForm] = useState({ name: "", role: "Health educator", description: "", personality: "", ageAppearance: "", face: "", hair: "", skinTone: "", wardrobe: "", colours: "", speakingStyle: "", referenceImage: "", referenceImagePath: "" })
  const [editingCharacterId, setEditingCharacterId] = useState(null)
  const [editingScript, setEditingScript] = useState(null)
  const [reviewNotes, setReviewNotes] = useState("")
  const [history, setHistory] = useState({ versions: [], approvals: [] })

  useEffect(() => {
    const value = routeParams?.section
    const nextSection = ["topics", "scripts", "characters", "library"].includes(value) ? value : "topics"
    setSection(nextSection)
    setEditingScript(null)
    const query = new URLSearchParams(window.location.search)
    const topic = query.get("topic") || ""
    const title = query.get("title") || ""
    const topicId = query.get("topicId") || ""
    if (nextSection === "scripts" && (topic || title)) setScriptForm(current => ({ ...current, topic, title, topicId }))
  }, [routeParams?.section])

  async function api(url, options = {}) {
    const response = await fetch(url, { cache: "no-store", ...options })
    const data = await response.json()
    if (!response.ok) {
      const details = Array.isArray(data.validation_issues) && data.validation_issues.length
        ? `\n\nWhat needs fixing:\n• ${data.validation_issues.join("\n• ")}`
        : ""
      throw new Error((data.error || "Request failed.") + details)
    }
    return data
  }

  async function loadAll() {
    setLoading(true)
    setError("")
    try {
      if (section === "topics") setTopics((await api("/api/ask-studio/topics")).topics || [])
      if (section === "scripts" || section === "library") {
        setScripts((await api("/api/ask-studio/scripts")).scripts || [])
        setCharacters((await api("/api/ask-studio/characters")).characters || [])
      }
      if (section === "characters") setCharacters((await api("/api/ask-studio/characters")).characters || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadAll() }, [section])

  async function researchTopics(event) {
    event.preventDefault()
    setBusy(true); setError(""); setNotice("")
    try {
      const data = await api("/api/ask-studio/topics/research", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(topicForm) })
      setTopics(current => [...data.topics, ...current])
      setNotice(`Generated and saved ${data.topics.length} topic suggestions. Verify medical facts and sources before scripting.`)
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }

  async function updateTopic(id, status) {
    setBusy(true); setError("")
    try {
      const data = await api("/api/ask-studio/topics", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status }) })
      setTopics(current => current.map(item => item.id === id ? data.topic : item))
      setNotice("Topic status updated.")
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }

  function createScriptFromTopic(topic) {
    const title = encodeURIComponent(topic.title)
    const brief = encodeURIComponent(topic.brief || topic.title)
    window.location.href = `/studio/scripts?topic=${brief}&title=${title}&topicId=${topic.id}`
  }

  async function generateScript(event) {
    event.preventDefault()
    setBusy(true); setError(""); setNotice("")
    try {
      const data = await api("/api/ask-studio/scripts/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...scriptForm, characterIds: scriptForm.characterIds || [] }) })
      setScripts(current => [data.script, ...current])
      setEditingScript(data.script)
      setNotice("Script generated and saved as a draft. A qualified clinician must review medical claims before publication.")
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }

  async function uploadCharacterReference(event) {
    const file = event.target.files?.[0]
    if (!file) return
    setBusy(true); setError(""); setNotice("")
    try {
      const form = new FormData()
      form.append("file", file)
      const data = await api("/api/ask-studio/characters/upload", { method: "POST", body: form })
      setCharacterForm(current => ({ ...current, referenceImage: data.signedUrl, referenceImagePath: data.path }))
      setNotice("Character reference uploaded to private storage. Save the character profile to attach it.")
    } catch (err) { setError(err.message) } finally { setBusy(false); event.target.value = "" }
  }

  async function saveCharacter(event) {
    event.preventDefault()
    setBusy(true); setError(""); setNotice("")
    try {
      const payload = {
        name: characterForm.name, role: characterForm.role, description: characterForm.description,
        personality: characterForm.personality,
        appearance: { age_appearance: characterForm.ageAppearance, face: characterForm.face, hair: characterForm.hair, skin_tone: characterForm.skinTone },
        wardrobe: { clothing: characterForm.wardrobe, colours: characterForm.colours },
        speaking_style: characterForm.speakingStyle,
        reference_image_url: characterForm.referenceImage || null,
        reference_image_path: characterForm.referenceImagePath || null,
        voice_identity: { status: "to_be_assigned_in_milestone_2" },
        approved_variations: []
      }
      const editing = Boolean(editingCharacterId)
      if (editing) payload.id = editingCharacterId
      const data = await api("/api/ask-studio/characters", { method: editing ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
      setCharacters(current => editing ? current.map(item => item.id === data.character.id ? data.character : item) : [data.character, ...current])
      setEditingCharacterId(null)
      setCharacterForm({ name: "", role: "Health educator", description: "", personality: "", ageAppearance: "", face: "", hair: "", skinTone: "", wardrobe: "", colours: "", speakingStyle: "", referenceImage: "", referenceImagePath: "" })
      setNotice(editing ? "Character profile updated." : "Character profile saved. Approve it after confirming the reference appearance.")
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }

  function editCharacter(character) {
    setEditingCharacterId(character.id)
    setCharacterForm({
      name: character.name || "", role: character.role || "Health educator", description: character.description || "",
      personality: character.personality || "", ageAppearance: character.appearance?.age_appearance || "",
      face: character.appearance?.face || "", hair: character.appearance?.hair || "", skinTone: character.appearance?.skin_tone || "",
      wardrobe: character.wardrobe?.clothing || "", colours: character.wardrobe?.colours || "",
      speakingStyle: character.speaking_style || "", referenceImage: character.reference_image_url || "", referenceImagePath: character.reference_image_path || ""
    })
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  async function setCharacterStatus(character, status) {
    setBusy(true); setError("")
    try {
      const data = await api("/api/ask-studio/characters", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
        id: character.id, name: character.name, role: character.role, description: character.description,
        personality: character.personality, appearance: character.appearance, wardrobe: character.wardrobe,
        speaking_style: character.speaking_style, voice_identity: character.voice_identity,
        reference_image_url: character.reference_image_path ? null : character.reference_image_url, reference_image_path: character.reference_image_path || null, approved_variations: character.approved_variations, status
      }) })
      setCharacters(current => current.map(item => item.id === character.id ? data.character : item))
      setNotice(`Character marked ${status}.`)
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }

  async function openEditor(script) {
    setEditingScript({ ...script })
    setReviewNotes("")
    try { setHistory(await api(`/api/ask-studio/scripts/history?scriptId=${encodeURIComponent(script.id)}`)) }
    catch { setHistory({ versions: [], approvals: [] }) }
  }

  async function saveScript(status) {
    if (!editingScript) return
    setBusy(true); setError(""); setNotice("")
    try {
      const data = await api("/api/ask-studio/scripts", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
        id: editingScript.id, title: editingScript.title, hook: editingScript.hook,
        narration: editingScript.narration, scenes: editingScript.scenes,
        call_to_action: editingScript.call_to_action, medical_review_notes: editingScript.medical_review_notes,
        character_id: editingScript.character_id || (editingScript.character_ids || [])[0] || null, character_ids: editingScript.character_ids || [], status: status || editingScript.status,
        reviewNotes, changeNote: status ? `Status changed to ${status}` : "Manual content edit"
      }) })
      setEditingScript(data.script)
      setScripts(current => current.map(item => item.id === data.script.id ? data.script : item))
      setNotice(status === "approved" ? "Script approved. It is ready for the next production milestone, not automatically published." : status === "in_review" ? "Script submitted for review." : status === "rejected" ? "Script returned for revision." : "Changes saved.")
      setHistory(await api(`/api/ask-studio/scripts/history?scriptId=${encodeURIComponent(data.script.id)}`))
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }

  const title = { topics: "Topic Research", scripts: "Script Generator", characters: "Character Studio", library: "Content Library" }[section]

  return (
    <main className="studio-section">
      <header className="section-top">
        <div><a href="/studio" className="back">← Studio dashboard</a><div className="eyebrow">MEDPACT CONTENT STUDIO</div><h1>{title}</h1></div>
        <span className="private-pill">PRIVATE WORKSPACE</span>
      </header>
      <nav className="section-nav">
        <a className={section === "topics" ? "active" : ""} href="/studio/topics">Topic Research</a>
        <a className={section === "scripts" ? "active" : ""} href="/studio/scripts">Script Generator</a>
        <a className={section === "characters" ? "active" : ""} href="/studio/characters">Character Studio</a>
        <a className={section === "library" ? "active" : ""} href="/studio/library">Content Library</a>
      </nav>
      {error && <div className="alert error" role="alert">{error}</div>}
      {notice && <div className="alert success" role="status">{notice}</div>}
      {loading ? <p className="muted">Loading workspace…</p> : null}

      {section === "topics" && <>
        <section className="panel">
          <h2>Discover healthcare topics</h2>
          <p className="muted">Generate topic ideas for patient education and awareness. AI suggestions are starting points, not verified medical research.</p>
          <form className="form-grid" onSubmit={researchTopics}>
            <label>Healthcare category<input value={topicForm.category} onChange={e => setTopicForm({ ...topicForm, category: e.target.value })} /></label>
            <label>Target audience<input value={topicForm.audience} onChange={e => setTopicForm({ ...topicForm, audience: e.target.value })} /></label>
            <label>Language<select value={topicForm.language} onChange={e => setTopicForm({ ...topicForm, language: e.target.value })}>{languages.map(x => <option key={x}>{x}</option>)}</select></label>
            <label>Format<select value={topicForm.format} onChange={e => setTopicForm({ ...topicForm, format: e.target.value })}>{formats.map(x => <option key={x}>{x}</option>)}</select></label>
            <label>Number of suggestions<select value={topicForm.count} onChange={e => setTopicForm({ ...topicForm, count: e.target.value })}>{["3","5","8"].map(x => <option key={x}>{x}</option>)}</select></label>
            <div className="form-action"><button disabled={busy}>{busy ? "Researching…" : "Generate topic ideas"}</button></div>
          </form>
        </section>
        <div className="list-heading"><h2>Saved topics</h2><span>{topics.length} topics</span></div>
        <div className="card-list">{topics.map(topic => <article className="item-card" key={topic.id}>
          <div className="item-meta">{topic.category} · {topic.language} · {topic.format} <span className={`status ${topic.status}`}>{topic.status}</span></div>
          <h3>{topic.title}</h3><p>{topic.brief}</p>
          {topic.research_notes?.key_points?.length > 0 && <ul>{topic.research_notes.key_points.map((point, i) => <li key={i}>{point}</li>)}</ul>}
          <div className="review-hint"><b>Verify before use:</b> {(topic.research_notes?.source_types_to_verify || []).join(", ") || "Authoritative clinical sources"} · Medical review: {topic.research_notes?.risk_notes || "Required"}</div>
          {(topic.source_links || []).length > 0 && <div className="source-links"><b>Research sources:</b> {(topic.source_links || []).map(source => <a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.title || source.url}</a>)}</div>}
          <div className="actions"><button onClick={() => createScriptFromTopic(topic)}>Create script from topic</button><button className="outline" onClick={() => updateTopic(topic.id, topic.status === "selected" ? "suggested" : "selected")}>{topic.status === "selected" ? "Unselect" : "Select topic"}</button><button className="quiet" onClick={() => updateTopic(topic.id, "archived")}>Archive</button></div>
        </article>)}</div>
      </>}

      {section === "scripts" && <>
        <section className="panel">
          <h2>Generate a new script</h2>
          <p className="muted">Create a first draft. Medical facts and safety language must be reviewed before approval.</p>
          <form className="form-grid" onSubmit={generateScript}>
            <label className="wide">Script title<input required value={scriptForm.title} onChange={e => setScriptForm({ ...scriptForm, title: e.target.value })} placeholder="e.g. Understanding blood pressure checks" /></label>
            <label className="wide">Topic / brief<textarea required rows="3" value={scriptForm.topic} onChange={e => setScriptForm({ ...scriptForm, topic: e.target.value })} placeholder="Describe what the audience should understand…" /></label>
            <label>Category<input value={scriptForm.category} onChange={e => setScriptForm({ ...scriptForm, category: e.target.value })} /></label>
            <label>Language<select value={scriptForm.language} onChange={e => setScriptForm({ ...scriptForm, language: e.target.value })}>{languages.map(x => <option key={x}>{x}</option>)}</select></label>
            <label>Format<select value={scriptForm.format} onChange={e => setScriptForm({ ...scriptForm, format: e.target.value })}>{formats.map(x => <option key={x}>{x}</option>)}</select></label>
            <label>Duration (seconds)<input type="number" min="15" max="600" value={scriptForm.duration} onChange={e => setScriptForm({ ...scriptForm, duration: e.target.value })} /></label>
            <label>Audience<input value={scriptForm.audience} onChange={e => setScriptForm({ ...scriptForm, audience: e.target.value })} /></label>
            <label className="wide">Recurring characters (select up to 5)<select multiple value={scriptForm.characterIds || []} onChange={e => setScriptForm({ ...scriptForm, characterIds: Array.from(e.target.selectedOptions).map(option => option.value).slice(0, 5) })}>{characters.filter(character => character.status !== "archived").map(character => <option key={character.id} value={character.id}>{character.name} · {character.role}</option>)}</select><span className="muted">Hold Ctrl (Windows) or Command (Mac) to select more than one. Reels use these characters with consistent appearance and light, respectful humour.</span></label>
            <label className="wide">Verified source notes (optional)<textarea rows="3" value={scriptForm.sourceNotes} onChange={e => setScriptForm({ ...scriptForm, sourceNotes: e.target.value })} placeholder="Paste relevant verified facts or source excerpts. Do not include patient identifiers." /></label>
            <div className="form-action"><button disabled={busy}>{busy ? "Generating…" : "Generate script with OpenAI"}</button></div>
          </form>
        </section>
        {editingScript && <ScriptEditor script={editingScript} setScript={setEditingScript} characters={characters} onSave={saveScript} busy={busy} reviewNotes={reviewNotes} setReviewNotes={setReviewNotes} history={history} />}
        <div className="list-heading"><h2>Recent scripts</h2><span>{scripts.length} scripts</span></div>
        <div className="card-list">{scripts.map(script => <article className="item-card compact" key={script.id}>
          <div className="item-meta">{script.category} · {script.language} · {script.format} <span className={`status ${script.status}`}>{script.status}</span></div>
          <h3>{script.title}</h3><p>{script.hook}</p><div className="actions"><button onClick={() => openEditor(script)}>Open editor</button></div>
        </article>)}</div>
      </>}

      {section === "characters" && <>
        <section className="panel">
          <h2>Create a recurring character</h2>
          <p className="muted">Define identity details precisely so future illustration and animation systems can preserve the same person across videos.</p>
          <form className="form-grid" onSubmit={saveCharacter}>
            <label>Character name<input required value={characterForm.name} onChange={e => setCharacterForm({ ...characterForm, name: e.target.value })} placeholder="e.g. Dr. Asha" /></label>
            <label>Role<select value={characterForm.role} onChange={e => setCharacterForm({ ...characterForm, role: e.target.value })}>{["Doctor","Patient","Health educator","Caregiver","Narrator","Other"].map(x => <option key={x}>{x}</option>)}</select></label>
            <label className="wide">Character description<textarea rows="2" value={characterForm.description} onChange={e => setCharacterForm({ ...characterForm, description: e.target.value })} /></label>
            <label>Age appearance<input value={characterForm.ageAppearance} onChange={e => setCharacterForm({ ...characterForm, ageAppearance: e.target.value })} placeholder="e.g. early 40s" /></label>
            <label>Face / defining features<input value={characterForm.face} onChange={e => setCharacterForm({ ...characterForm, face: e.target.value })} /></label>
            <label>Hair<input value={characterForm.hair} onChange={e => setCharacterForm({ ...characterForm, hair: e.target.value })} /></label>
            <label>Skin tone / appearance<input value={characterForm.skinTone} onChange={e => setCharacterForm({ ...characterForm, skinTone: e.target.value })} /></label>
            <label>Personality<input value={characterForm.personality} onChange={e => setCharacterForm({ ...characterForm, personality: e.target.value })} placeholder="e.g. calm, reassuring, practical" /></label>
            <label>Clothing / wardrobe<input value={characterForm.wardrobe} onChange={e => setCharacterForm({ ...characterForm, wardrobe: e.target.value })} /></label>
            <label>Signature colours<input value={characterForm.colours} onChange={e => setCharacterForm({ ...characterForm, colours: e.target.value })} /></label>
            <label>Speaking style<input value={characterForm.speakingStyle} onChange={e => setCharacterForm({ ...characterForm, speakingStyle: e.target.value })} /></label>
            <label className="wide">Upload character reference image (PNG, JPG or WebP · max 4 MB)<input type="file" accept="image/png,image/jpeg,image/webp" onChange={uploadCharacterReference} disabled={busy} />{characterForm.referenceImage && <img className="reference-preview" src={characterForm.referenceImage} alt="Character reference preview" />}</label>
            <div className="form-action"><button disabled={busy}>{busy ? "Saving…" : editingCharacterId ? "Update character profile" : "Save character profile"}</button>{editingCharacterId && <button type="button" className="outline" onClick={() => { setEditingCharacterId(null); setCharacterForm({ name: "", role: "Health educator", description: "", personality: "", ageAppearance: "", face: "", hair: "", skinTone: "", wardrobe: "", colours: "", speakingStyle: "", referenceImage: "", referenceImagePath: "" }) }}>Cancel edit</button>}</div>
          </form>
        </section>
        <div className="list-heading"><div><h2>Character library</h2><p className="muted">The 11 Medpact cast profiles are preloaded. Upload each individual reference sheet before approving an identity; voice recordings can be attached later.</p></div><span>{characters.length} characters</span></div>
        <div className="card-list">{characters.map(character => <article className="item-card" key={character.id}>
          <div className="item-meta">{character.role} <span className={`status ${character.status}`}>{character.status}</span></div>
          <div className="character-row">{character.reference_image_url ? <img src={character.reference_image_url} alt={`${character.name} reference`} /> : <div className="avatar-placeholder">{character.name.slice(0,1).toUpperCase()}</div>}<div><h3>{character.name}</h3><p>{character.description || character.personality}</p></div></div>
          <div className="review-hint"><b>Identity:</b> {character.appearance?.age_appearance || "Age not set"} · {character.appearance?.face || "Facial details not set"} · {character.appearance?.hair || "Hair not set"}<br/><b>Wardrobe:</b> {character.wardrobe?.clothing || "Not set"} · {character.wardrobe?.colours || "Colours not set"}<br/><b>Voice direction:</b> {character.voice_identity?.tone || character.speaking_style || "Not set"}<br/><b>Voice recording:</b> {character.voice_identity?.voice_status || "Not assigned"}<br/><b>Reference:</b> {character.reference_image_url ? "Private reference image attached" : "Reference image still needs uploading"}</div>
          <div className="actions"><button className="outline" onClick={() => editCharacter(character)}>Edit identity</button><button disabled={busy || character.status === "approved" || !character.reference_image_path} title={!character.reference_image_path ? "Upload the individual character reference image before approval." : ""} onClick={() => setCharacterStatus(character, "approved")}>Approve identity</button><button className="outline" disabled={busy} onClick={() => setCharacterStatus(character, "draft")}>Return to draft</button><button className="quiet" disabled={busy} onClick={() => setCharacterStatus(character, "archived")}>Archive</button></div>
        </article>)}</div>
      </>}

      {section === "library" && <>
        <div className="list-heading"><div><h2>Content library</h2><p className="muted">Edit, submit for review, approve or return scripts for revision.</p></div><span>{scripts.length} scripts</span></div>
        <div className="card-list">{scripts.map(script => <article className="item-card compact" key={script.id}>
          <div className="item-meta">{script.category} · {script.language} · v{script.version} <span className={`status ${script.status}`}>{script.status}</span></div>
          <h3>{script.title}</h3><p>{script.hook}</p><div className="actions"><button onClick={() => openEditor(script)}>Review / edit</button></div>
        </article>)}</div>
        {editingScript && <ScriptEditor script={editingScript} setScript={setEditingScript} characters={characters} onSave={saveScript} busy={busy} reviewNotes={reviewNotes} setReviewNotes={setReviewNotes} history={history} />}
      </>}
      <style jsx>{styles}</style>
    </main>
  )
}

function ScriptEditor({ script, setScript, characters, onSave, busy, reviewNotes, setReviewNotes, history }) {
  const [scenesText, setScenesText] = useState(JSON.stringify(script.scenes || [], null, 2))
  const [sceneError, setSceneError] = useState("")
  const [sceneBusy, setSceneBusy] = useState(null)
  useEffect(() => { setScenesText(JSON.stringify(script.scenes || [], null, 2)); setSceneError("") }, [script.id, script.version])
  const update = (key, value) => setScript(current => ({ ...current, [key]: value }))
  function commitScenes() {
    try {
      const parsed = JSON.parse(scenesText)
      if (!Array.isArray(parsed)) throw new Error("Scenes must be a JSON array.")
      update("scenes", parsed.slice(0, 40))
      setSceneError("")
    } catch (err) { setSceneError(err.message || "Invalid scenes JSON.") }
  }
  return <section className="panel editor">
    <div className="list-heading"><div><h2>Edit: {script.title}</h2><p className="muted">Version {script.version} · {script.language} · {script.status}</p></div><button className="outline" onClick={() => setScript(null)}>Close editor</button></div>
    <label>Title<input value={script.title || ""} onChange={e => update("title", e.target.value)} /></label>
    <label>Opening hook<textarea rows="2" value={script.hook || ""} onChange={e => update("hook", e.target.value)} /></label>
    <label>Full narration<textarea rows="8" value={script.narration || ""} onChange={e => update("narration", e.target.value)} /></label>
    <label>Scenes (JSON)<textarea rows="8" value={scenesText} onChange={e => setScenesText(e.target.value)} onBlur={commitScenes} />{sceneError && <span className="scene-error">{sceneError}</span>}</label>
    <section className="scene-production">
      <div className="list-heading"><div><h3>Scene visuals</h3><p className="muted">Generate one vertical image per scene. Approved character references are used to keep faces and wardrobe consistent.</p></div><span>{(script.scenes || []).filter(scene => scene.generated_image_path).length}/{(script.scenes || []).length} ready</span></div>
      <div className="scene-grid">
        {(script.scenes || []).map((scene, index) => <article className="scene-visual-card" key={scene.scene_number || index}>
          <div className="scene-visual-head"><b>Scene {scene.scene_number || index + 1}</b><span>{scene.character_name || scene.speaker || "Scene"}</span></div>
          {scene.generated_image_url ? <img className="scene-generated-image" style={{ display: "block", width: "100%", maxWidth: "420px", height: "auto", aspectRatio: "2 / 3", objectFit: "contain", objectPosition: "center", margin: "0 auto", background: "#06151b" }} src={scene.generated_image_url} alt={`Generated visual for scene ${scene.scene_number || index + 1}`} /> : <div className="scene-image-placeholder">No visual generated yet</div>}
          <p>{scene.visual_direction || scene.narration || "No scene description."}</p>
          <button type="button" className="outline" disabled={sceneBusy === (scene.scene_number || index + 1) || busy} onClick={async () => {
            const number = Number(scene.scene_number || index + 1)
            setSceneBusy(number); setSceneError("")
            try {
              const response = await fetch("/api/ask-studio/scripts/scene-image", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ scriptId: script.id, sceneNumber: number }) })
              const result = await response.json()
              if (!response.ok) throw new Error(result.error || "Unable to generate scene image.")
              const nextScenes = (script.scenes || []).map((item, i) => (Number(item.scene_number || i + 1) === number ? result.scene : item))
              setScript(current => ({ ...current, scenes: nextScenes }))
              setScenesText(JSON.stringify(nextScenes, null, 2))
            } catch (err) { setSceneError(err.message || "Scene image generation failed.") }
            finally { setSceneBusy(null) }
          }}>{sceneBusy === (scene.scene_number || index + 1) ? "Generating image…" : scene.generated_image_path ? "Regenerate image" : "Generate scene image"}</button>
        </article>)}
      </div>
      {sceneError && <span className="scene-error">{sceneError}</span>}
    </section>
    <label>Call to action<textarea rows="2" value={script.call_to_action || ""} onChange={e => update("call_to_action", e.target.value)} /></label>
    <label>Medical review notes<textarea rows="3" value={script.medical_review_notes || ""} onChange={e => update("medical_review_notes", e.target.value)} /></label>
    <label>Assign recurring characters (up to 5)<select multiple value={script.character_ids?.length ? script.character_ids : (script.character_id ? [script.character_id] : [])} onChange={e => { const ids = Array.from(e.target.selectedOptions).map(option => option.value).slice(0, 5); update("character_ids", ids); update("character_id", ids[0] || null) }}>{characters.filter(character => character.status !== "archived").map(character => <option key={character.id} value={character.id}>{character.name} · {character.status}</option>)}</select></label>
    <label>Reviewer notes<textarea rows="2" value={reviewNotes || ""} onChange={e => setReviewNotes?.(e.target.value)} placeholder="Optional approval or revision notes…" /></label>
    <div className="actions wrap"><button disabled={busy} onClick={() => onSave()}>Save draft changes</button><button className="outline" disabled={busy} onClick={() => onSave("in_review")}>Submit for review</button><button disabled={busy} onClick={() => onSave("approved")}>Approve script</button><button className="danger" disabled={busy} onClick={() => onSave("rejected")}>Return for revision</button></div>
    {history && <div className="history"><h3>Version history</h3>{(history.versions || []).map(version => <p key={version.id}>v{version.version} · {version.change_note || "Updated"} · {version.changed_by} · {new Date(version.created_at).toLocaleString()}</p>)}<h3>Review history</h3>{(history.approvals || []).map(item => <p key={item.id}>{item.action} · {item.actor} · {item.notes || "No notes"} · {new Date(item.created_at).toLocaleString()}</p>)}</div>}
  </section>
}

const styles = `
:global(*){box-sizing:border-box}:global(html),:global(body){margin:0;min-height:100%;background:#071820;font-family:Arial,Helvetica,sans-serif}
.studio-section{min-height:100vh;background:radial-gradient(circle at 84% 0%,rgba(36,132,119,.13),transparent 32%),#071820;color:#eff8f4;padding:30px clamp(16px,5vw,70px) 60px}
.section-top{display:flex;align-items:end;justify-content:space-between;gap:18px;border-bottom:1px solid rgba(176,224,209,.13);padding-bottom:23px}
.back{display:inline-block;color:#8bd9c8;text-decoration:none;font-size:11px;margin-bottom:20px}
.eyebrow{font-size:9px;letter-spacing:1.7px;color:#8bd9c8;font-weight:700}
h1{font-size:34px;letter-spacing:-1.3px;margin:7px 0 0}
.private-pill{font-size:9px;letter-spacing:1px;border:1px solid rgba(135,215,194,.25);border-radius:20px;padding:8px 12px;color:#8bd9c8}
.section-nav{display:flex;gap:7px;overflow-x:auto;padding:19px 0 24px}
.section-nav a{white-space:nowrap;padding:10px 13px;border:1px solid rgba(176,224,209,.13);border-radius:7px;color:#9bb8b0;text-decoration:none;font-size:11px}
.section-nav a.active,.section-nav a:hover{background:rgba(130,217,194,.1);border-color:rgba(130,217,194,.4);color:#c6f3e6}
.panel,.item-card{border:1px solid rgba(176,224,209,.14);border-radius:12px;background:rgba(11,39,47,.72);padding:22px;margin-bottom:18px}
h2{font-size:17px;margin:0 0 8px;letter-spacing:-.3px}
h3{font-size:15px;margin:9px 0;color:#f0f8f4}
.muted{color:#9ab5b1;font-size:12px;line-height:1.7;margin:0 0 18px}
.form-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-top:20px}
label{display:grid;gap:7px;color:#c5dad2;font-size:11px}
input,textarea,select{width:100%;border:1px solid rgba(174,224,210,.2);border-radius:7px;background:#071c23;color:#eff8f4;padding:11px 12px;font:inherit;font-size:12px;outline:none}
textarea{resize:vertical;line-height:1.6}
input:focus,textarea:focus,select:focus{border-color:#82d9c2;box-shadow:0 0 0 3px rgba(130,217,194,.1)}
.wide{grid-column:1/-1}.form-action{display:flex;align-items:end}
button{border:1px solid #a1ead7;border-radius:7px;background:#a1ead7;color:#082a30;font-weight:750;font-size:11px;padding:11px 15px;cursor:pointer}
button:disabled{opacity:.5;cursor:wait}
button.outline{background:transparent;color:#b8d8cd;border-color:rgba(176,224,209,.27)}
button.quiet{background:transparent;color:#8fa9a3;border-color:transparent}
button.danger{background:transparent;color:#ffb4aa;border-color:rgba(255,180,170,.35)}
.alert{padding:12px 15px;border-radius:8px;font-size:12px;margin:0 0 15px}
.alert.error{background:rgba(150,45,45,.16);border:1px solid rgba(255,150,140,.25);color:#ffb4aa}
.alert.success{background:rgba(50,130,105,.15);border:1px solid rgba(135,215,194,.25);color:#a8e8d5}
.list-heading{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:30px 0 13px}
.list-heading>span{color:#8ba8a1;font-size:10px}
.card-list{display:grid;gap:12px}
.item-card{margin:0;padding:19px}
.item-card p{color:#a4bdb5;font-size:12px;line-height:1.7;margin:6px 0 12px}
.item-card ul{color:#a4bdb5;font-size:11px;line-height:1.7;padding-left:18px}
.item-meta{font-size:9px;letter-spacing:.4px;color:#83aaa0;display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.status{border-radius:20px;padding:4px 8px;background:rgba(180,200,190,.1);color:#b7c9c2;text-transform:capitalize}
.status.approved,.status.selected{background:rgba(74,170,130,.16);color:#9ee2c8}
.status.rejected,.status.archived{background:rgba(180,100,90,.13);color:#e9aaa1}
.review-hint{border-left:2px solid rgba(135,215,194,.45);padding:8px 11px;margin:14px 0;color:#91aaa2;font-size:10px;line-height:1.7;background:rgba(5,24,30,.4)}.source-links{display:flex;gap:9px;flex-wrap:wrap;align-items:center;color:#91aaa2;font-size:10px;margin:10px 0}.source-links a{color:#8bd9c8;text-decoration:underline;text-underline-offset:2px}
.actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:15px}
.actions.wrap{margin-top:18px}
.compact{padding:17px}
.character-row{display:flex;align-items:center;gap:14px;margin-top:13px}
.character-row img,.avatar-placeholder{width:68px;height:68px;border-radius:12px;object-fit:cover;border:1px solid rgba(176,224,209,.2)}.reference-preview{display:block;max-width:180px;max-height:180px;object-fit:contain;border:1px solid rgba(176,224,209,.2);border-radius:10px;margin-top:8px}
.avatar-placeholder{display:grid;place-items:center;background:#16404a;color:#a1ead7;font-size:25px;font-weight:700}
.character-row p{margin:0}
.editor{margin-top:25px;display:grid;gap:13px}
.editor .list-heading{margin:0 0 6px}
.history{border-top:1px solid rgba(176,224,209,.12);padding-top:15px;margin-top:12px}
.history h3{font-size:12px;color:#9bdcc9}
.history p{font-size:10px;color:#8fa9a3;line-height:1.6}.scene-error{color:#ffb4aa;font-size:10px}
select[multiple]{min-height:118px}select[multiple] option{padding:5px}.studio-section .muted{display:block;margin-top:5px}@media(max-width:700px){.studio-section{padding:22px 15px 40px}.section-top{align-items:flex-start;flex-direction:column}h1{font-size:29px}.form-grid{grid-template-columns:1fr}.wide{grid-column:auto}.panel{padding:17px}.list-heading{align-items:flex-start}}
`
