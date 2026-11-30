"use client"

import { useState } from "react"

const suggestions = [
  "I need a knee replacement. Which specialist should I consult?",
  "I am looking for a heart hospital in Vijayawada.",
  "Which doctor should I see for frequent headaches?",
]

const specialties = [
  { number: "01", name: "Heart & circulation", detail: "Cardiology · Cardiac surgery", symbol: "♡" },
  { number: "02", name: "Bones & joints", detail: "Orthopedics · Spine care", symbol: "⌁" },
  { number: "03", name: "Brain & nerves", detail: "Neurology · Neurosurgery", symbol: "◉" },
  { number: "04", name: "Cancer care", detail: "Medical · Surgical oncology", symbol: "✳" },
  { number: "05", name: "Children's health", detail: "Pediatrics · Pediatric surgery", symbol: "✧" },
  { number: "06", name: "Women's health", detail: "Gynecology · Obstetrics", symbol: "❋" },
]

export default function AskHomePage() {
  const [language, setLanguage] = useState("English")
  const [question, setQuestion] = useState("")
  const [submitted, setSubmitted] = useState(false)

  function goToAsk() {
    document.getElementById("ask-box")?.scrollIntoView({ behavior: "smooth", block: "center" })
    window.setTimeout(() => document.getElementById("patient-question")?.focus(), 450)
  }

  function chooseSuggestion(value) {
    setQuestion(value)
    setSubmitted(false)
    goToAsk()
  }

  function submitQuestion(event) {
    event.preventDefault()
    if (!question.trim()) return
    setSubmitted(true)
  }

  return (
    <main className="ask-site">
      <header className="topbar">
        <a className="wordmark" href="#home" aria-label="Medpact Ask home">
          <span className="brand-symbol"><i /><i /><i /><i /></span>
          <span>medpact<span className="brand-light">ask</span><small>HEALTHCARE DISCOVERY</small></span>
        </a>
        <nav className="top-links" aria-label="Main navigation">
          <a href="#how-it-works">How it works</a>
          <a href="#specialties">Explore specialties</a>
          <a href="#about">About Medpact Ask</a>
        </nav>
        <div className="top-actions">
          <label className="language-select">
            <span className="sr-only">Choose language</span>
            <select value={language} onChange={(event) => setLanguage(event.target.value)}>
              <option>English</option>
              <option>తెలుగు</option>
              <option>हिन्दी</option>
            </select>
          </label>
          <button className="nav-cta" onClick={goToAsk}>Ask Medpact <span>↗</span></button>
        </div>
      </header>

      <section className="hero" id="home">
        <div className="hero-gridlines" />
        <div className="hero-glow glow-a" />
        <div className="hero-glow glow-b" />
        <div className="hero-inner">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> A clearer way to find care</div>
            <h1>When health<br />questions arise,<br /><em>start with clarity.</em></h1>
            <p className="hero-lead">Tell us what kind of care you’re looking for. We’ll help you understand which specialist or hospital may be relevant to your needs.</p>
            <div className="hero-buttons">
              <button className="primary-button" onClick={goToAsk}>Start your search <span>↗</span></button>
              <a className="text-button" href="#how-it-works">See how it works <span>↓</span></a>
            </div>
            <div className="hero-footnote"><span className="tiny-shield">◇</span> Healthcare discovery, in the language you’re comfortable with</div>
          </div>

          <div className="visual-stage" aria-label="Abstract three-dimensional healthcare network illustration">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="orbit orbit-three" />
            <div className="core-shadow" />
            <div className="core-object">
              <div className="core-inner"><span>+</span></div>
            </div>
            <div className="node node-top"><span className="node-icon">✧</span><b>Specialists</b><small>Relevant expertise</small></div>
            <div className="node node-right"><span className="node-icon">⌂</span><b>Hospitals</b><small>Care options</small></div>
            <div className="node node-bottom"><span className="node-icon">◎</span><b>Your needs</b><small>Clear next steps</small></div>
            <div className="node node-left"><span className="node-icon">⌖</span><b>Location</b><small>Near you & beyond</small></div>
            <div className="stage-caption"><span /> CONNECTING THE RIGHT INFORMATION</div>
          </div>
        </div>
        <div className="hero-bottom"><span>01 / DISCOVER</span><span>Thoughtful guidance. Better-informed choices.</span><span>SCROLL TO EXPLORE ↓</span></div>
      </section>

      <section className="ask-section" id="ask-box">
        <div className="section-kicker">LET’S UNDERSTAND WHAT YOU NEED</div>
        <div className="ask-heading">
          <h2>What can we help<br /><em>you find today?</em></h2>
          <p>Describe your healthcare requirement in your own words. You can write in English, Telugu or Hindi.</p>
        </div>
        <form className="question-card" onSubmit={submitQuestion}>
          <div className="question-top"><span className="online-dot" /> MEDPACT ASK <span className="secure-note">A simple place to begin</span></div>
          <label className="sr-only" htmlFor="patient-question">Describe what healthcare you are looking for</label>
          <textarea id="patient-question" value={question} onChange={(event) => { setQuestion(event.target.value); setSubmitted(false) }} placeholder="For example: I’m looking for a good orthopedic specialist for knee replacement in Vijayawada…" rows={3} />
          <div className="question-bottom">
            <span className="language-hint">Language: <b>{language}</b></span>
            <button className="send-button" type="submit" disabled={!question.trim()}>Explore care options <span>↗</span></button>
          </div>
          {submitted && <div className="prototype-notice" role="status"><b>Your question is ready.</b> The live provider-discovery service is being built. This preview does not yet search doctors or hospitals, and it does not provide a diagnosis. Your question has not been sent or stored.</div>}
        </form>
        <div className="suggestion-row"><span>TRY ASKING</span>{suggestions.map((item) => <button key={item} onClick={() => chooseSuggestion(item)}>{item} <span>↗</span></button>)}</div>
      </section>

      <section className="specialty-section" id="specialties">
        <div className="specialty-top">
          <div><div className="section-kicker">A PLACE TO START</div><h2>Explore care<br /><em>by specialty.</em></h2></div>
          <p>Not sure what kind of doctor you need? Start with the area of care. Medpact Ask is designed to help connect your requirement with the right medical specialty.</p>
        </div>
        <div className="specialty-grid">
          {specialties.map((item) => <article className="specialty-card" key={item.number}><div className="specialty-card-top"><span>{item.number}</span><i>{item.symbol}</i></div><h3>{item.name}</h3><p>{item.detail}</p><button onClick={() => chooseSuggestion("I need help finding the right specialist for " + item.name.toLowerCase() + ".")}>Explore <span>↗</span></button></article>)}
        </div>
      </section>

      <section className="process-section" id="how-it-works">
        <div className="process-intro"><div className="section-kicker">SIMPLE BY DESIGN</div><h2>From a question<br />to a <em>clearer direction.</em></h2><p>No complicated forms. Start with what you know, and take it one step at a time.</p></div>
        <div className="process-list">
          <div className="process-item"><span>01</span><div><h3>Tell us what you’re looking for</h3><p>Share the treatment, concern or type of care you have in mind.</p></div><b>↗</b></div>
          <div className="process-item"><span>02</span><div><h3>We identify the relevant specialty</h3><p>We help translate your requirement into the kind of specialist or facility to look for.</p></div><b>↗</b></div>
          <div className="process-item"><span>03</span><div><h3>Explore relevant care options</h3><p>Discover doctors and hospitals with clear information about available verification.</p></div><b>↗</b></div>
        </div>
      </section>

      <section className="trust-section" id="about">
        <div className="trust-mark"><span className="brand-symbol large"><i /><i /><i /><i /></span><span>MEDPACT<br /><b>ASK</b></span></div>
        <div className="trust-copy"><div className="section-kicker">INFORMED. NOT OVERWHELMED.</div><h2>Healthcare discovery<br />should feel <em>human.</em></h2><p>Medpact Ask is being built to help people find relevant doctors and hospitals with more confidence — including in the language they’re most comfortable using.</p></div>
        <div className="trust-note"><span>OUR PROMISE</span><p>Clear information. Transparent sources. No promises of a “best” doctor without evidence.</p></div>
      </section>

      <footer className="footer"><a className="wordmark footer-mark" href="#home"><span className="brand-symbol"><i /><i /><i /><i /></span><span>medpact<span className="brand-light">ask</span><small>HEALTHCARE DISCOVERY</small></span></a><span>© {new Date().getFullYear()} Medpact Ask</span><span>Helping you find a clearer direction.</span><a href="https://medpact.in" target="_blank" rel="noreferrer">Part of Medpact ↗</a></footer>

      <style jsx>{`
        :global(*) { box-sizing: border-box; }
        :global(html) { scroll-behavior: smooth; }
        :global(body) { margin: 0; background: #f5f7f6; color: #132a31; font-family: Arial, Helvetica, sans-serif; }
        .ask-site { --ink:#142d34; --muted:#718287; --teal:#8be1ce; --mint:#b8f0df; overflow:hidden; background:#f5f7f6; }
        .topbar { height:82px; display:flex; align-items:center; justify-content:space-between; padding:0 6.5%; background:#071b22; color:#fff; position:relative; z-index:5; border-bottom:1px solid rgba(255,255,255,.08); }
        .wordmark { display:flex; align-items:center; gap:11px; color:#f4fbf9; text-decoration:none; font-size:21px; font-weight:750; letter-spacing:-1px; line-height:1; }
        .wordmark small { display:block; font-size:7px; letter-spacing:2px; color:#7c9b9e; font-weight:700; margin-top:6px; }
        .brand-light { color:#8be1ce; font-weight:400; }
        .brand-symbol { width:34px; height:34px; border:1px solid rgba(139,225,206,.55); border-radius:11px; display:grid; grid-template-columns:1fr 1fr; gap:3px; padding:7px; transform:rotate(-8deg); }
        .brand-symbol i { background:#8be1ce; border-radius:2px; display:block; }
        .brand-symbol i:nth-child(2), .brand-symbol i:nth-child(3) { opacity:.48; }
        .top-links { display:flex; gap:34px; align-items:center; }
        .top-links a { color:#a7b9bb; font-size:12px; text-decoration:none; transition:color .2s; }
        .top-links a:hover { color:white; }
        .top-actions { display:flex; align-items:center; gap:17px; }
        .language-select select { background:transparent; color:#d7e5e3; border:0; outline:0; font-size:12px; padding:9px 3px; cursor:pointer; }
        .language-select option { color:#142d34; }
        .nav-cta, .primary-button { border:0; border-radius:6px; background:#a4ead8; color:#09252b; font-weight:750; padding:13px 18px; font-size:12px; cursor:pointer; transition:transform .2s, box-shadow .2s; }
        .nav-cta:hover, .primary-button:hover { transform:translateY(-2px); box-shadow:0 10px 28px rgba(139,225,206,.2); }
        .nav-cta span, .primary-button span { margin-left:12px; font-size:15px; }
        .hero { min-height:680px; position:relative; background:#071b22; color:white; isolation:isolate; overflow:hidden; }
        .hero-gridlines { position:absolute; inset:0; opacity:.18; background-image:linear-gradient(rgba(153,207,199,.12) 1px,transparent 1px),linear-gradient(90deg,rgba(153,207,199,.12) 1px,transparent 1px); background-size:76px 76px; mask-image:linear-gradient(90deg,black,transparent 90%); z-index:-1; }
        .hero-glow { position:absolute; border-radius:50%; filter:blur(2px); pointer-events:none; z-index:-1; }
        .glow-a { width:530px; height:530px; right:8%; top:4%; background:radial-gradient(circle,rgba(52,167,151,.2),rgba(52,167,151,0) 68%); }
        .glow-b { width:340px; height:340px; left:18%; bottom:-30%; background:radial-gradient(circle,rgba(31,104,111,.24),transparent 70%); }
        .hero-inner { width:min(1240px,87%); min-height:630px; margin:auto; display:grid; grid-template-columns: .92fr 1.08fr; align-items:center; gap:5%; padding:55px 0 75px; }
        .hero-copy { position:relative; z-index:2; padding:20px 0 10px; }
        .eyebrow, .section-kicker { font-size:9px; letter-spacing:2.5px; font-weight:800; color:#83cdbd; }
        .eyebrow { display:flex; align-items:center; gap:10px; margin-bottom:27px; }
        .eyebrow-dot, .online-dot { width:7px; height:7px; background:#8be1ce; border-radius:50%; box-shadow:0 0 14px #8be1ce; }
        h1 { margin:0; font-size:clamp(54px,6vw,82px); line-height:.99; letter-spacing:-5px; font-weight:500; }
        h1 em, h2 em { font-family:Georgia,serif; font-weight:400; color:#9be5d2; }
        .hero-lead { max-width:450px; margin:27px 0 30px; color:#a6b9bb; font-size:15px; line-height:1.85; }
        .hero-buttons { display:flex; align-items:center; gap:27px; }
        .primary-button { padding:16px 21px; font-size:12px; }
        .text-button { color:#c3d2d0; font-size:12px; text-decoration:none; }
        .text-button span { color:#8be1ce; margin-left:8px; }
        .hero-footnote { display:flex; align-items:center; gap:10px; color:#6f8b8e; font-size:10px; margin-top:42px; letter-spacing:.2px; }
        .tiny-shield { color:#8be1ce; font-size:17px; }
        .visual-stage { min-height:500px; position:relative; display:flex; align-items:center; justify-content:center; perspective:1000px; }
        .core-object { width:230px; height:230px; border-radius:35% 65% 58% 42% / 44% 40% 60% 56%; background:linear-gradient(145deg,#c1f8e7 0%,#5bbba9 34%,#1d6b72 66%,#123b4a 100%); box-shadow:inset -22px -25px 50px rgba(0,20,32,.55), inset 15px 15px 35px rgba(255,255,255,.45),0 45px 100px rgba(41,191,167,.24); transform:rotate(-24deg) rotateY(-18deg); animation:floatCore 8s ease-in-out infinite; position:relative; z-index:2; }
        .core-object:before { content:""; position:absolute; inset:13px; border:1px solid rgba(255,255,255,.36); border-radius:inherit; }
        .core-inner { position:absolute; inset:32px; border-radius:50%; background:radial-gradient(circle at 35% 28%,rgba(255,255,255,.65),rgba(115,220,195,.2) 24%,rgba(4,49,61,.72) 75%); display:grid; place-items:center; box-shadow:inset 0 0 40px rgba(0,20,30,.4); }
        .core-inner span { font-size:78px; font-weight:200; color:#d7fff2; text-shadow:0 0 35px rgba(181,255,230,.9); transform:rotate(24deg); }
        .core-shadow { position:absolute; width:310px; height:60px; bottom:88px; border-radius:50%; background:rgba(0,0,0,.42); filter:blur(25px); transform:rotate(-12deg); }
        .orbit { position:absolute; width:430px; height:180px; border:1px solid rgba(141,229,211,.28); border-radius:50%; transform:rotate(-28deg); }
        .orbit-one { width:470px; height:200px; }
        .orbit-two { width:390px; height:330px; transform:rotate(57deg); border-color:rgba(141,229,211,.18); }
        .orbit-three { width:530px; height:370px; transform:rotate(-65deg); border-style:dashed; border-color:rgba(141,229,211,.12); }
        .node { position:absolute; z-index:3; min-width:137px; padding:12px 14px 12px 44px; border:1px solid rgba(180,233,220,.19); border-radius:9px; background:rgba(13,45,53,.76); backdrop-filter:blur(12px); box-shadow:0 15px 40px rgba(0,0,0,.18); }
        .node-icon { position:absolute; left:13px; top:14px; color:#9be5d2; font-size:18px; }
        .node b, .node small { display:block; }
        .node b { font-size:10px; color:#e3f2ed; font-weight:650; }
        .node small { color:#7f9d9e; font-size:8px; margin-top:5px; }
        .node-top { top:30px; left:39%; }
        .node-right { right:-2%; top:46%; }
        .node-bottom { bottom:26px; left:37%; }
        .node-left { left:-2%; top:48%; }
        .stage-caption { position:absolute; bottom:0; right:0; color:#64878a; font-size:8px; letter-spacing:2px; display:flex; align-items:center; gap:9px; }
        .stage-caption span { width:20px; height:1px; background:#83cdbd; }
        .hero-bottom { position:absolute; bottom:0; left:6.5%; right:6.5%; border-top:1px solid rgba(255,255,255,.1); height:51px; display:flex; align-items:center; justify-content:space-between; color:#658185; font-size:8px; letter-spacing:1.5px; }
        .hero-bottom span:nth-child(2) { color:#9bb0af; letter-spacing:.3px; font-size:10px; }
        .ask-section { padding:112px 8% 115px; background:#f5f7f6; }
        .section-kicker { color:#3d9385; margin-bottom:20px; }
        .ask-heading { display:flex; justify-content:space-between; align-items:end; gap:35px; margin-bottom:36px; }
        h2 { font-size:clamp(42px,5vw,62px); line-height:1.02; letter-spacing:-3px; font-weight:500; margin:0; color:#16323a; }
        h2 em { color:#398f82; }
        .ask-heading p { max-width:390px; color:#73858a; font-size:13px; line-height:1.8; margin:0 0 5px; }
        .question-card { max-width:1000px; border:1px solid #dce6e2; background:#fff; border-radius:13px; padding:25px 28px 20px; box-shadow:0 24px 70px rgba(19,52,54,.07); }
        .question-top { display:flex; align-items:center; gap:10px; font-size:9px; font-weight:800; letter-spacing:1.8px; color:#315e60; }
        .secure-note { margin-left:auto; font-size:10px; color:#9aa9a8; font-weight:400; letter-spacing:0; }
        .question-card textarea { width:100%; border:0; outline:0; resize:vertical; min-height:105px; padding:25px 0 12px; font:16px/1.7 Arial,sans-serif; color:#18353b; background:transparent; }
        .question-card textarea::placeholder { color:#a9b6b4; }
        .question-bottom { display:flex; align-items:center; justify-content:space-between; border-top:1px solid #edf1ef; padding-top:17px; }
        .language-hint { color:#9aa9a8; font-size:10px; }.language-hint b { color:#486c6a; }
        .send-button { background:#12343a; color:white; border:0; border-radius:6px; padding:14px 18px; font-size:11px; cursor:pointer; }
        .send-button:disabled { opacity:.38; cursor:not-allowed; }.send-button span { color:#9be5d2; margin-left:13px; }
        .prototype-notice { margin-top:16px; border-radius:7px; background:#f0f8f5; color:#55716e; padding:13px 15px; font-size:11px; line-height:1.7; }.prototype-notice b { color:#1e554d; }
        .suggestion-row { max-width:1000px; display:flex; align-items:center; flex-wrap:wrap; gap:9px; margin-top:20px; }
        .suggestion-row>span { font-size:8px; letter-spacing:1.5px; color:#91a19e; font-weight:800; margin-right:5px; }
        .suggestion-row button { border:1px solid #dce6e2; border-radius:30px; background:transparent; padding:9px 12px; color:#6d8180; font-size:9px; cursor:pointer; transition:all .2s; }.suggestion-row button:hover { border-color:#8bc9b9; color:#285d55; background:#fff; }.suggestion-row button span { color:#3d9385; margin-left:5px; }
        .specialty-section { padding:105px 8% 115px; background:#eaf0ed; }
        .specialty-top { display:flex; justify-content:space-between; align-items:end; gap:40px; margin-bottom:45px; }.specialty-top p { max-width:390px; color:#718480; font-size:13px; line-height:1.85; margin:0 0 5px; }
        .specialty-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:13px; }
        .specialty-card { min-height:210px; background:#f8faf8; border:1px solid #dce5df; padding:22px 23px; border-radius:9px; transition:transform .25s,box-shadow .25s,border-color .25s; }.specialty-card:hover { transform:translateY(-5px); border-color:#b4d4c7; box-shadow:0 18px 35px rgba(22,60,51,.07); }
        .specialty-card-top { display:flex; justify-content:space-between; color:#91a49d; font-size:9px; }.specialty-card-top i { font-style:normal; font-size:23px; color:#4b9b8a; }
        .specialty-card h3 { margin:30px 0 7px; font-size:19px; letter-spacing:-.5px; font-weight:550; color:#19373b; }.specialty-card p { margin:0; color:#82928d; font-size:10px; }.specialty-card button { margin-top:22px; padding:0; border:0; background:none; color:#357f73; font-size:10px; cursor:pointer; }.specialty-card button span { margin-left:9px; }
        .process-section { padding:115px 8%; display:grid; grid-template-columns:.85fr 1.15fr; gap:10%; background:#fff; }.process-intro p { max-width:330px; color:#7d8d8e; font-size:13px; line-height:1.85; margin-top:25px; }.process-list { border-top:1px solid #e6ece9; }.process-item { display:grid; grid-template-columns:45px 1fr 20px; gap:20px; align-items:start; padding:26px 0; border-bottom:1px solid #e6ece9; }.process-item>span { color:#459688; font-size:10px; padding-top:4px; }.process-item h3 { margin:0 0 8px; font-size:16px; font-weight:550; color:#1a383c; }.process-item p { margin:0; color:#849391; font-size:11px; line-height:1.7; }.process-item>b { color:#469889; font-weight:400; }
        .trust-section { background:#0b252c; color:white; padding:80px 8%; display:grid; grid-template-columns:.55fr 1.1fr .7fr; align-items:center; gap:7%; }.trust-mark { display:flex; align-items:center; gap:12px; font-size:12px; letter-spacing:2px; line-height:1.5; color:#b8ceca; }.trust-mark b { color:#8be1ce; font-weight:500; }.brand-symbol.large { width:50px; height:50px; padding:10px; border-radius:15px; }.trust-copy .section-kicker { color:#83cdbd; }.trust-copy h2 { color:#f3faf7; font-size:clamp(36px,4vw,49px); }.trust-copy p { color:#91aaa8; max-width:450px; font-size:12px; line-height:1.9; margin:20px 0 0; }.trust-note { border-left:1px solid rgba(255,255,255,.16); padding-left:24px; }.trust-note span { font-size:8px; letter-spacing:2px; color:#7cbcaf; }.trust-note p { color:#b0c2be; font:16px/1.6 Georgia,serif; }
        .footer { min-height:85px; padding:20px 6.5%; background:#071b22; color:#6e898b; display:flex; align-items:center; justify-content:space-between; gap:20px; font-size:9px; }.footer-mark { font-size:16px; }.footer-mark .brand-symbol { width:28px; height:28px; padding:6px; border-radius:8px; }.footer a:last-child { color:#9bdcca; text-decoration:none; }
        .sr-only { position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip:rect(0,0,0,0); white-space:nowrap; border:0; }
        @keyframes floatCore { 0%,100% { transform:translateY(0) rotate(-24deg) rotateY(-18deg); } 50% { transform:translateY(-15px) rotate(-19deg) rotateY(-8deg); } }
        @media (max-width:1000px) { .topbar { padding:0 4%; }.top-links { gap:17px; }.hero-inner { width:92%; grid-template-columns:1fr 1fr; gap:2%; }.node-left { left:-5%; }.node-right { right:-5%; }.ask-section,.specialty-section,.process-section,.trust-section { padding-left:6%; padding-right:6%; } }
        @media (max-width:760px) { .topbar { height:70px; padding:0 20px; }.top-links { display:none; }.top-actions { gap:10px; }.nav-cta { padding:11px 12px; font-size:10px; }.hero-inner { display:flex; flex-direction:column; align-items:stretch; padding:75px 0 80px; gap:20px; }.hero-copy { padding:0; }.hero h1 { font-size:clamp(52px,12vw,72px); letter-spacing:-3.5px; }.hero-lead { font-size:13px; max-width:480px; }.visual-stage { min-height:390px; transform:scale(.88); transform-origin:center top; margin-bottom:-35px; }.core-object { width:180px; height:180px; }.core-inner span { font-size:60px; }.orbit-one { width:350px; height:150px; }.orbit-two { width:310px; height:260px; }.orbit-three { width:390px; height:300px; }.node-top { top:18px; }.node-bottom { bottom:15px; }.node-left { left:-1%; }.node-right { right:-1%; }.hero-bottom { left:5%; right:5%; }.hero-bottom span:nth-child(2) { display:none; }.ask-section,.specialty-section { padding:78px 6%; }.ask-heading,.specialty-top { display:block; }.ask-heading p,.specialty-top p { margin-top:22px; }.question-card { padding:20px 18px; }.question-card textarea { font-size:14px; }.suggestion-row { align-items:flex-start; }.suggestion-row>span { width:100%; margin-bottom:4px; }.specialty-grid { grid-template-columns:repeat(2,1fr); }.specialty-card { min-height:195px; padding:18px; }.specialty-card h3 { font-size:16px; }.process-section { grid-template-columns:1fr; padding:80px 6%; gap:45px; }.trust-section { grid-template-columns:1fr 1fr; padding:65px 6%; gap:35px 20px; }.trust-copy { grid-column:1/-1; grid-row:1; }.trust-mark { grid-column:1; }.trust-note { grid-column:2; }.footer { flex-wrap:wrap; padding:25px 6%; }.footer>span:nth-of-type(2) { display:none; } }
        @media (max-width:430px) { .wordmark { font-size:18px; }.brand-symbol { width:30px; height:30px; }.language-select select { max-width:76px; font-size:10px; }.hero-inner { width:88%; }.hero h1 { font-size:51px; }.hero-buttons { gap:17px; }.primary-button { padding:15px 16px; }.visual-stage { margin-left:-12px; margin-right:-12px; transform:scale(.76); margin-bottom:-75px; }.node { min-width:118px; padding:10px 10px 10px 37px; }.node-icon { left:10px; }.node b { font-size:9px; }.node small { font-size:7px; }.stage-caption { right:5px; font-size:7px; }.hero-bottom { font-size:7px; }.ask-heading h2,.specialty-top h2 { font-size:44px; }.question-top { font-size:8px; }.secure-note { font-size:9px; }.question-bottom { gap:8px; }.send-button { padding:13px 12px; font-size:9px; }.specialty-grid { gap:8px; }.specialty-card { padding:14px; min-height:185px; }.specialty-card h3 { font-size:14px; }.specialty-card p { font-size:9px; }.trust-section { grid-template-columns:1fr; }.trust-mark,.trust-note { grid-column:1; }.trust-note { border-left:0; border-top:1px solid rgba(255,255,255,.16); padding:20px 0 0; }.footer { gap:15px; }.footer>span:nth-of-type(1) { margin-left:auto; } }
        @media (prefers-reduced-motion:reduce) { :global(html) { scroll-behavior:auto; } *,*::before,*::after { animation-duration:.01ms!important; animation-iteration-count:1!important; transition-duration:.01ms!important; } }
      `}</style>
    </main>
  )
}
