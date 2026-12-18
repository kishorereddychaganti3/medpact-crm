"use client"

import { useEffect, useState } from "react"

const emptyStats = { topics: 0, drafts: 0, approved: 0, characters: 0 }

export default function AskContentStudioPage() {
  const [checking, setChecking] = useState(true)
  const [authenticated, setAuthenticated] = useState(false)
  const [username, setUsername] = useState("")
  const [loginName, setLoginName] = useState("")
  const [password, setPassword] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [stats, setStats] = useState(emptyStats)

  async function loadSession() {
    try {
      const response = await fetch("/api/ask-studio/auth/session", { cache: "no-store" })
      if (!response.ok) return
      const data = await response.json()
      setAuthenticated(true)
      setUsername(data.username || "Studio editor")
      const overview = await fetch("/api/ask-studio/overview", { cache: "no-store" })
      if (overview.ok) {
        const result = await overview.json()
        setStats(result.stats || emptyStats)
      }
    } catch {
      setError("Unable to connect to the Content Studio.")
    } finally {
      setChecking(false)
    }
  }

  useEffect(() => { loadSession() }, [])

  async function signIn(event) {
    event.preventDefault()
    setBusy(true)
    setError("")
    try {
      const response = await fetch("/api/ask-studio/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: loginName, password })
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || "Unable to sign in.")
      setAuthenticated(true)
      setUsername(data.username || loginName)
      setPassword("")
      const overview = await fetch("/api/ask-studio/overview", { cache: "no-store" })
      if (overview.ok) setStats((await overview.json()).stats || emptyStats)
    } catch (err) {
      setError(err.message || "Unable to sign in.")
    } finally {
      setBusy(false)
    }
  }

  async function signOut() {
    await fetch("/api/ask-studio/auth/logout", { method: "POST" })
    setAuthenticated(false)
    setUsername("")
  }

  if (checking) return <main className="studio-shell"><div className="studio-loading">Opening Medpact Studio…</div><style jsx>{styles}</style></main>

  if (!authenticated) return (
    <main className="studio-shell">
      <section className="login-card">
        <div className="brand-mark">M</div>
        <div className="eyebrow">MEDPACT · PRIVATE WORKSPACE</div>
        <h1>Content Studio</h1>
        <p className="muted">A dedicated workspace for healthcare topics, scripts and recurring characters.</p>
        <form onSubmit={signIn}>
          <label>Username<input autoComplete="username" value={loginName} onChange={e => setLoginName(e.target.value)} required /></label>
          <label>Password<input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
          {error && <p className="error" role="alert">{error}</p>}
          <button disabled={busy}>{busy ? "Signing in…" : "Sign in securely"}</button>
        </form>
        <p className="security-note">Private admin access · Patient-facing Ask conversations are separate.</p>
      </section>
      <style jsx>{styles}</style>
    </main>
  )

  return (
    <main className="studio-shell">
      <header className="topbar">
        <div><div className="eyebrow">MEDPACT · HEALTHCARE CONTENT WORKSPACE</div><h1>Content Studio</h1></div>
        <div className="user-area"><span>{username}</span><button className="secondary" onClick={signOut}>Sign out</button></div>
      </header>
      <section className="welcome-row">
        <div><h2>Build useful healthcare content.</h2><p className="muted">Research topics, develop scripts and maintain consistent Medpact characters.</p></div>
        <span className="private-label">PRIVATE WORKSPACE</span>
      </section>
      <section className="stats-grid">
        <article><span>Research topics</span><strong>{stats.topics}</strong><small>Saved topic ideas</small></article>
        <article><span>Script drafts</span><strong>{stats.drafts}</strong><small>Work in progress</small></article>
        <article><span>Approved scripts</span><strong>{stats.approved}</strong><small>Ready for production</small></article>
        <article><span>Characters</span><strong>{stats.characters}</strong><small>Reusable identities</small></article>
      </section>
      <section className="workspace-grid">
        <a href="/studio/topics"><b>01 · Topic Research</b><span>Discover and organise patient-friendly healthcare topics.</span><em>Open workspace ↗</em></a>
        <a href="/studio/scripts"><b>02 · Script Generator</b><span>Create and edit scripts in English, Telugu and Hindi.</span><em>Open workspace ↗</em></a>
        <a href="/studio/characters"><b>03 · Character Studio</b><span>Define recurring characters and save visual references.</span><em>Open workspace ↗</em></a>
        <a href="/studio/library"><b>04 · Content Library</b><span>Manage drafts, versions, reviews and approvals.</span><em>Open workspace ↗</em></a>
      </section>
      <footer>Milestone 1 · Content foundation <span>Video rendering and publishing will be added in later milestones.</span></footer>
      <style jsx>{styles}</style>
    </main>
  )
}

const styles = `
:global(*){box-sizing:border-box}
:global(html),:global(body){margin:0;min-height:100%;background:#071820;font-family:Arial,Helvetica,sans-serif}
.studio-shell{min-height:100vh;background:radial-gradient(circle at 80% 5%,rgba(36,132,119,.16),transparent 32%),#071820;color:#eff8f4;padding:38px clamp(20px,6vw,88px) 50px}
.studio-loading{min-height:80vh;display:grid;place-items:center;color:#a8c4bc;font-size:14px}
.login-card{width:min(100%,430px);margin:9vh auto 0;padding:38px;border:1px solid rgba(172,224,207,.17);border-radius:18px;background:rgba(11,37,44,.88);box-shadow:0 30px 100px rgba(0,0,0,.28)}
.brand-mark{width:43px;height:43px;display:grid;place-items:center;border-radius:13px;background:#a1ead7;color:#082a30;font-weight:900;font-size:22px;margin-bottom:30px}
.eyebrow{color:#8bd9c8;font-size:9px;font-weight:700;letter-spacing:1.8px}
h1{font-size:clamp(29px,4vw,42px);letter-spacing:-1.8px;margin:10px 0 8px;font-weight:650}
.muted{color:#9ab5b1;line-height:1.7;font-size:13px}
form{display:grid;gap:17px;margin-top:28px}
label{display:grid;gap:8px;color:#c7dcd5;font-size:12px}
input{width:100%;height:45px;padding:0 13px;border:1px solid rgba(174,224,210,.2);border-radius:8px;background:#071c23;color:#f5fbf8;font-size:14px;outline:none}
input:focus{border-color:#82d9c2;box-shadow:0 0 0 3px rgba(130,217,194,.1)}
button{border:0;border-radius:8px;background:#a1ead7;color:#082a30;font-weight:750;padding:13px 18px;cursor:pointer}
button:disabled{opacity:.6;cursor:wait}
.error{color:#ffb4aa;font-size:12px;margin:0}
.security-note{margin:22px 0 0;color:#71908d;font-size:10px}
.topbar{display:flex;align-items:center;justify-content:space-between;gap:20px;padding-bottom:26px;border-bottom:1px solid rgba(176,224,209,.13)}
.topbar h1{font-size:32px;margin-bottom:0}
.user-area{display:flex;align-items:center;gap:14px;color:#b5cdc5;font-size:12px}
.secondary{background:transparent;color:#b7d4ca;border:1px solid rgba(176,224,209,.2);padding:10px 15px}
.welcome-row{display:flex;align-items:end;justify-content:space-between;gap:20px;padding:42px 0 28px}
h2{font-size:24px;letter-spacing:-.7px;margin:0 0 7px}
.welcome-row p{margin:0}
.private-label{font-size:9px;letter-spacing:1.2px;color:#87d7c2;border:1px solid rgba(135,215,194,.25);padding:8px 11px;border-radius:20px}
.stats-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
.stats-grid article{padding:20px;border:1px solid rgba(176,224,209,.13);border-radius:12px;background:rgba(13,43,50,.65);display:grid;gap:7px}
.stats-grid span{font-size:11px;color:#9ab9b0}.stats-grid strong{font-size:30px;font-weight:650}.stats-grid small{font-size:10px;color:#6f938e}
.workspace-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-top:28px}
.workspace-grid a{min-height:155px;text-decoration:none;color:#edf8f3;padding:23px;border:1px solid rgba(176,224,209,.14);border-radius:12px;background:rgba(11,39,47,.7);display:flex;flex-direction:column;gap:12px;transition:border-color .2s,transform .2s}
.workspace-grid a:hover{border-color:rgba(135,215,194,.55);transform:translateY(-2px)}
.workspace-grid b{font-size:14px}.workspace-grid span{font-size:12px;color:#9ab5b1;line-height:1.6}.workspace-grid em{font-style:normal;color:#8bd9c8;font-size:10px;margin-top:auto}
footer{margin-top:32px;padding-top:17px;border-top:1px solid rgba(176,224,209,.1);font-size:10px;color:#8bd9c8;display:flex;justify-content:space-between;gap:20px}
footer span{color:#6f918d}
@media(max-width:760px){.studio-shell{padding:25px 18px 35px}.stats-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.workspace-grid{grid-template-columns:1fr}.welcome-row{align-items:flex-start;flex-direction:column}.topbar{align-items:flex-start;flex-direction:column}.user-area{width:100%;justify-content:space-between}footer{flex-direction:column}.login-card{padding:27px 22px}}
`
