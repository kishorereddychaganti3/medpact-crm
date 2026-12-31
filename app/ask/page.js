"use client"

import Link from "next/link"

const features = [
  {
    number: "01",
    title: "Understand your care",
    description: "Make sense of medical terms, specialties and the questions worth asking a qualified healthcare professional.",
    icon: "✳",
    href: "/chat",
    action: "Talk to Ask AI",
  },
  {
    number: "02",
    title: "Explore specialties",
    description: "Get a clearer introduction to the different medical specialties and the care they generally focus on.",
    icon: "⌘",
    href: "/medical-specialties",
    action: "Explore specialties",
  },
  {
    number: "03",
    title: "Navigate your next step",
    description: "Prepare for conversations about doctors, hospitals, services and the information you should confirm.",
    icon: "↗",
    href: "/find-doctors",
    action: "Explore doctor discovery",
  },
]

const quickPrompts = [
  "Which specialist should I consult for recurring headaches?",
  "Explain the difference between a cardiologist and a cardiac surgeon.",
  "What should I ask a hospital before planning treatment?",
]

export default function AskHomePage() {
  return (
    <main className="ask-home">
      <header className="site-header">
        <Link href="/" className="brand" aria-label="Ask Medpact home">
          <img className="brand-logo" src="/medpact-recruitment-logo.png" alt="Medpact Healthcare" />
        </Link>

        <nav className="desktop-nav" aria-label="Main navigation">
          <Link href="/chat">Ask AI</Link>
          <a href="#how-it-helps">How it helps</a>
          <Link href="/medical-specialties">Specialties</Link>
          <Link href="/find-doctors">Find doctors</Link>
          <Link href="/find-hospitals">Find hospitals</Link>
        </nav>

      </header>

      <section className="hero">
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-glow glow-left" aria-hidden="true" />
        <div className="hero-glow glow-right" aria-hidden="true" />

        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-pulse" /> A MORE INTELLIGENT WAY TO EXPLORE HEALTHCARE</div>
          <h1>Clarity for your<br />health journey<span className="title-period">.</span></h1>
          <p className="hero-lede">Good healthcare decisions begin with understanding. Ask questions, explore medical specialties and find a clearer direction — with Ask Medpact.</p>

          <div className="hero-actions">
            <a href="https://ask.medpact.in/chat" className="primary-cta"><span className="cta-chat-icon" aria-hidden="true">✦</span><span className="cta-label">Start your conversation</span><span className="cta-arrow" aria-hidden="true">→</span></a>
            <a href="#how-it-helps" className="secondary-cta">Discover how it works <span>↓</span></a>
          </div>


        </div>

        <div className="hero-visual" aria-label="Animated medical hologram illustration">
          <div className="visual-aura" />
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="orbit orbit-three" />
          <div className="visual-core">
            <div className="core-glass" />
            <img src="https://content.dashtoon.ai/user-uploaded-files/ccd31a7d-7d5e-4038-8e6b-5eddb5dfc029.png" alt="Full-body cyan medical hologram with visible internal organs" fetchPriority="high" />

          </div>
          <nav className="anatomy-hotspots" aria-label="Choose an organ to ask about">
            <a className="anatomy-label label-ears" href="https://ask.medpact.in/chat?part=Ears" style={{top:"13%",right:"0%"}}><span className="organ-symbol">◖</span><span>Ears</span><b aria-hidden="true">›</b></a>
            <a className="anatomy-label label-nose" href="https://ask.medpact.in/chat?part=Nose" style={{top:"13%",left:"0%"}}><span className="organ-symbol">◉</span><span>Nose</span><b aria-hidden="true">›</b></a>
            <a className="anatomy-label label-tonsils" href="https://ask.medpact.in/chat?part=Tonsils" style={{top:"35%",right:"0%"}}><span className="organ-symbol">✣</span><span>Tonsils</span><b aria-hidden="true">›</b></a>
            <a className="anatomy-label label-larynx" href="https://ask.medpact.in/chat?part=Voice%20box" style={{top:"35%",left:"0%"}}><span className="organ-symbol">≋</span><span>Voice box</span><b aria-hidden="true">›</b></a>
            <a className="anatomy-label label-throat" href="https://ask.medpact.in/chat?part=Throat" style={{top:"24%",left:"0%"}}><span className="organ-symbol">✧</span><span>Throat</span><b aria-hidden="true">›</b></a>
            <a className="anatomy-label label-sinuses" href="https://ask.medpact.in/chat?part=Sinuses" style={{top:"2%",left:"0%"}}><span className="organ-symbol">✣</span><span>Sinuses</span><b aria-hidden="true">›</b></a>
            <a className="anatomy-label label-brain" href="https://ask.medpact.in/chat?part=Brain" style={{top:"2%",right:"0%"}}><span className="organ-symbol">♧</span><span>Brain</span><b aria-hidden="true">›</b></a>
            <a className="anatomy-label label-lungs" href="https://ask.medpact.in/chat?part=Lungs" style={{top:"46%",left:"0%"}}><span className="organ-symbol">♧</span><span>Lungs</span><b aria-hidden="true">›</b></a>
            <a className="anatomy-label label-heart" href="https://ask.medpact.in/chat?part=Heart" style={{top:"24%",right:"0%"}}><span className="organ-symbol">♥</span><span>Heart</span><b aria-hidden="true">›</b></a>
            <a className="anatomy-label label-liver" href="https://ask.medpact.in/chat?part=Liver" style={{top:"57%",left:"0%"}}><span className="organ-symbol">◈</span><span>Liver</span><b aria-hidden="true">›</b></a>
            <a className="anatomy-label label-stomach" href="https://ask.medpact.in/chat?part=Stomach" style={{top:"46%",right:"0%"}}><span className="organ-symbol">◔</span><span>Stomach</span><b aria-hidden="true">›</b></a>
            <a className="anatomy-label label-kidneys" href="https://ask.medpact.in/chat?part=Kidneys" style={{top:"68%",left:"0%"}}><span className="organ-symbol">◉</span><span>Kidneys</span><b aria-hidden="true">›</b></a>
            <a className="anatomy-label label-intestines" href="https://ask.medpact.in/chat?part=Intestines" style={{top:"57%",right:"0%"}}><span className="organ-symbol">▤</span><span>Intestines</span><b aria-hidden="true">›</b></a>
            <a className="anatomy-label label-bones" href="https://ask.medpact.in/chat?part=Bones" style={{top:"79%",left:"0%"}}><span className="organ-symbol">♟</span><span>Bones &amp; joints</span><b aria-hidden="true">›</b></a>
            <a className="anatomy-label label-legs" href="https://ask.medpact.in/chat?part=Legs%20and%20feet" style={{top:"68%",right:"0%"}}><span className="organ-symbol">↟</span><span>Legs &amp; feet</span><b aria-hidden="true">›</b></a>
          </nav>
          <div className="orbit-node node-one"><span /> AI-POWERED DISCOVERY</div>
          <div className="orbit-node node-two"><span /> HUMAN-CENTERED CARE</div>
          <div className="orbit-node node-three"><span /> KNOWLEDGE, CONNECTED</div>
          <div className="visual-index">01 <i /> HEALTHCARE, REIMAGINED</div>
        </div>

        <div className="hero-bottom feature-ribbon">
          <div className="ribbon-feature"><span className="ribbon-icon">⬡</span><span><strong>Trusted Information</strong><small>from reliable sources</small></span></div>
          <div className="ribbon-feature"><span className="ribbon-icon">ϟ</span><span><strong>Instant Answers</strong><small>in simple language</small></span></div>
          <div className="ribbon-feature"><span className="ribbon-icon">♡</span><span><strong>Better Decisions</strong><small>for a healthier tomorrow</small></span></div>
          <div className="ribbon-feature"><span className="ribbon-icon">✚</span><span><strong>Powered by Medpact</strong><small>Healthcare Intelligence</small></span></div>
        </div>
      </section>

      <section className="intro-section" id="how-it-helps">
        <div className="section-kicker">HEALTHCARE CAN FEEL COMPLEX. GET A CLEARER START.</div>
        <div className="intro-grid">
          <h2>Less searching.<br /><em>More understanding.</em></h2>
          <p>From unfamiliar medical terms to understanding which specialty may be relevant, Ask Medpact helps make healthcare information easier to navigate — one question at a time.</p>
        </div>

        <div className="feature-grid">
          {features.map((feature) => (
            <article className="feature-card" key={feature.number}>
              <div className="feature-top"><span>{feature.number} / 03</span><span className="feature-icon">{feature.icon}</span></div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
              <Link href={feature.href}>{feature.action} <span>↗</span></Link>
            </article>
          ))}
        </div>
      </section>

      <section className="question-section">
        <div className="question-orb" aria-hidden="true"><div /><div /><div /></div>
        <div className="question-copy">
          <div className="section-kicker">YOUR QUESTIONS HAVE A PLACE HERE</div>
          <h2>Start wherever<br /><em>you are.</em></h2>
          <p>You do not need to know the medical terminology. Describe what you want to understand in your own words. Ask Medpact can help explain general healthcare information and possible next steps.</p>
        </div>
        <div className="prompt-panel">
          <div className="prompt-panel-head"><span className="assistant-dot" /> IDEAS TO GET YOU STARTED <span className="panel-spark">✳</span></div>
          {quickPrompts.map((prompt, index) => (
            <Link href="/chat" className="prompt-item" key={prompt}>
              <span className="prompt-number">0{index + 1}</span>
              <span>{prompt}</span>
              <b>↗</b>
            </Link>
          ))}
          <div className="prompt-foot">ENGLISH <i /> తెలుగు <i /> हिन्दी</div>
        </div>
      </section>

      <section className="safety-strip">
        <span className="safety-icon">✚</span>
        <p><strong>Helpful information, with the right boundaries.</strong> Ask Medpact provides general healthcare information and navigation support. It does not diagnose, prescribe or replace a qualified healthcare professional. For emergencies in India, call 112 or visit the nearest emergency department.</p>
      </section>

      <footer className="site-footer">
        <div className="footer-main">
          <Link href="/" className="brand footer-brand" aria-label="Ask Medpact home">
            <img className="brand-logo" src="/medpact-recruitment-logo-transparent.svg" alt="Medpact Healthcare" />
          </Link>
          <p>Healthcare intelligence, made more human.</p>
          <Link href="/chat" className="footer-cta">Ask Medpact AI ↗</Link>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Medpact Healthcare Private Limited</span>
          <div><Link href="/find-doctors">Doctor discovery</Link><Link href="/find-hospitals">Hospital discovery</Link><Link href="/medical-specialties">Medical specialties</Link></div>
          <span>EN · తెలుగు · हिन्दी</span>
        </div>
      </footer>

      <style jsx>{`
        :global(*){box-sizing:border-box}
        :global(html){scroll-behavior:smooth;background:#06151d}
        :global(body){margin:0;background:#06151d;color:#f3f8f6;font-family:Arial,Helvetica,sans-serif}
        :global(.ask-home a),:global(.ask-home a:visited){color:inherit;text-decoration:none;-webkit-tap-highlight-color:transparent}
        :global(.ask-home a:hover){text-decoration:none}
        :global(.ask-home a:focus-visible){outline:2px solid #9cebd6;outline-offset:4px;border-radius:3px}
        .ask-home{--ink:#f3f8f6;--muted:#a9c3d2;--mint:#16e5ed;--line:rgba(74,208,235,.22);min-height:100vh;background:radial-gradient(ellipse at 76% 43%,rgba(0,145,177,.25),transparent 40%),linear-gradient(115deg,#00111d 0%,#031c2b 53%,#002434 100%);color:var(--ink);overflow:hidden}
        .site-header{height:88px;padding:0 clamp(22px,4vw,66px);display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);position:relative;z-index:10;background:rgba(0,13,24,.78);backdrop-filter:blur(18px)}
        .brand{display:flex;align-items:center;text-decoration:none;flex-shrink:0}
        .brand-logo{display:block;width:220px;height:72px;max-height:72px;object-fit:contain;object-position:left center;filter:drop-shadow(0 0 10px rgba(0,220,237,.18));mix-blend-mode:screen}
        .footer-brand .brand-logo{width:166px;max-height:62px}
        .desktop-nav{display:flex;align-items:center;gap:clamp(16px,2.2vw,34px)}
        .desktop-nav a,.desktop-nav a:visited{display:inline-flex;align-items:center;font-family:inherit;font-size:13px!important;font-weight:600;line-height:1.25;color:#d5e9f0!important;text-decoration:none;transition:color .2s;white-space:nowrap}
        .desktop-nav a:hover{color:#a4f1dc}
        .header-cta{font-size:11px;font-weight:750;text-decoration:none;color:#071e25!important;background:#a1ead7;border-radius:5px;padding:13px 17px;white-space:nowrap;box-shadow:0 7px 24px rgba(106,221,190,.12)}
        .header-cta span{margin-left:12px;font-size:15px}
        .hero{min-height:690px;height:min(790px,calc(100svh - 88px));max-height:850px;display:grid;grid-template-columns:1.02fr .98fr;align-items:center;gap:2%;position:relative;padding:50px clamp(22px,7vw,112px) 92px;isolation:isolate}
        .hero-grid{position:absolute;inset:0;z-index:-2;opacity:.28;background-image:linear-gradient(rgba(137,206,194,.12) 1px,transparent 1px),linear-gradient(90deg,rgba(137,206,194,.12) 1px,transparent 1px);background-size:66px 66px;mask-image:radial-gradient(ellipse at 70% 47%,#000,transparent 72%)}
        .hero-glow{position:absolute;z-index:-1;pointer-events:none;border-radius:50%;filter:blur(5px)}
        .glow-left{width:540px;height:540px;left:-350px;bottom:-340px;background:radial-gradient(circle,rgba(0,144,194,.24),transparent 70%)}
        .glow-right{width:760px;height:760px;right:-160px;top:-100px;background:radial-gradient(circle,rgba(0,205,237,.30),rgba(0,111,160,.12) 42%,transparent 68%)}
        .hero-copy{position:relative;z-index:3;max-width:660px;padding-bottom:30px}
        .eyebrow,.section-kicker{font-size:9px;font-weight:750;letter-spacing:2px;color:#92d9c8;display:flex;align-items:center;gap:10px}
        .eyebrow-pulse,.assistant-dot{width:7px;height:7px;display:inline-block;border-radius:50%;background:#9cebd6;box-shadow:0 0 14px #9cebd6}
        h1{font-family:Inter,"Segoe UI",Arial,sans-serif;font-size:clamp(54px,6.15vw,86px);line-height:1.015;letter-spacing:-.065em;font-weight:680;margin:31px 0 26px;color:#f5fbff;text-wrap:balance;text-shadow:0 2px 24px rgba(93,226,244,.07)}
        .title-period{color:#9cebd6}
        .hero-lede{font-size:15px;line-height:1.9;color:#9db4b6;max-width:490px;margin:0}
        .hero-actions{display:flex;align-items:center;gap:27px;flex-wrap:wrap;margin-top:38px}
        .primary-cta,.primary-cta:link,.primary-cta:visited{position:relative;isolation:isolate;display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:15px!important;min-width:285px;min-height:68px;padding:0 29px!important;border:1px solid rgba(145,255,251,.98)!important;border-radius:999px!important;background:linear-gradient(110deg,#16e3cf 0%,#08bce8 55%,#087ce5 100%)!important;color:#00202e!important;text-decoration:none!important;font-family:inherit;font-size:16px!important;font-weight:800!important;letter-spacing:-.015em;line-height:1!important;box-shadow:0 0 0 5px rgba(0,205,232,.10),0 15px 38px rgba(0,183,226,.34),inset 0 2px 0 rgba(255,255,255,.52)!important;transition:transform .22s ease,box-shadow .22s ease,filter .22s ease;overflow:hidden;cursor:pointer;white-space:nowrap}
        .primary-cta:before{content:"";position:absolute;inset:1px;border-radius:inherit;background:linear-gradient(110deg,rgba(255,255,255,.28),transparent 38%,rgba(255,255,255,.10));z-index:-1;pointer-events:none}
        .cta-chat-icon{display:grid;place-items:center;width:36px;height:36px;border-radius:50%;background:rgba(0,35,58,.15);font-size:20px;box-shadow:inset 0 1px 2px rgba(255,255,255,.2)}
        .cta-label{font-size:16px;font-weight:800;letter-spacing:-.02em}
        .cta-arrow{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:rgba(0,35,58,.16);font-size:23px;line-height:1}
        .primary-cta:hover{transform:translateY(-3px);filter:saturate(1.12);box-shadow:0 0 0 5px rgba(0,205,232,.11),0 18px 44px rgba(0,183,226,.36),inset 0 1px 0 rgba(255,255,255,.5)}
        .primary-cta:focus-visible{outline:3px solid #b9fff8;outline-offset:5px}
        .primary-cta:focus-visible{outline:3px solid #b9fff8;outline-offset:5px}
        .secondary-cta,.secondary-cta:visited{font-size:11px;color:#b4c9c7!important;text-decoration:none}.secondary-cta span{margin-left:9px;color:#9cebd6}
        
        .hero-visual{height:min(650px,74vh);min-height:470px;position:relative;display:grid;place-items:center;perspective:1100px;isolation:isolate;overflow:visible}

        .visual-aura{position:absolute;width:88%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,rgba(0,224,246,.34),rgba(0,105,171,.18) 43%,transparent 72%);filter:blur(14px);animation:auraPulse 6s ease-in-out infinite}
        .visual-core{width:min(76%,470px);height:100%;position:relative;display:grid;place-items:center;z-index:8;isolation:isolate;animation:figureFloat 7s ease-in-out infinite;transform-style:preserve-3d;pointer-events:none}
        .visual-core img{width:100%;height:100%;object-fit:contain;object-position:center center;filter:drop-shadow(0 0 28px rgba(0,225,247,.34)) drop-shadow(0 0 58px rgba(0,160,220,.18));transform:translateZ(30px);pointer-events:none}
        .anatomy-hotspots{position:absolute;inset:0;width:100%;height:100%;z-index:9999;pointer-events:none;overflow:visible;display:block}
        .anatomy-label,.anatomy-label:visited{position:absolute;z-index:10000;pointer-events:auto;display:flex;align-items:center;gap:9px;min-height:42px;padding:9px 15px;border:1px solid rgba(38,232,245,.95);border-radius:28px;background:rgba(0,22,37,.98);color:#efffff!important;font-size:12px;font-weight:700;letter-spacing:.1px;white-space:nowrap;box-shadow:0 0 0 1px rgba(20,188,224,.18),0 0 22px rgba(0,213,242,.32);backdrop-filter:blur(12px);text-decoration:none!important;cursor:pointer;transition:background .18s,border-color .18s,box-shadow .18s,transform .18s}
        .anatomy-label:hover,.anatomy-label:focus-visible{background:#07536a;border-color:#c3ffff;box-shadow:0 0 24px rgba(0,225,245,.5);transform:scale(1.06);outline:2px solid #9ffff5;outline-offset:3px}
        .anatomy-label:after{content:"";position:absolute;top:50%;width:clamp(32px,4.2vw,72px);height:1px;background:#35e8f3;box-shadow:0 0 8px #35e8f3;pointer-events:none}
        .label-brain:after,.label-heart:after,.label-stomach:after,.label-intestines:after{right:100%}
        .label-lungs:after,.label-liver:after,.label-kidneys:after{left:100%}
        .organ-symbol{display:grid;place-items:center;width:20px;height:20px;color:#4df7f1;font-size:17px;line-height:1}
        .anatomy-label b{font-size:19px;line-height:12px;color:#55f4f3;margin-left:3px}
        .label-brain:after,.label-heart:after,.label-stomach:after,.label-intestines:after,.label-legs:after{right:100%}.label-lungs:after,.label-liver:after,.label-kidneys:after,.label-bones:after{left:100%}


        .core-glass{position:absolute;width:55%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,rgba(112,241,206,.13),transparent 68%);filter:blur(8px)}
        .orbit{position:absolute;left:50%;top:50%;border:1px solid rgba(148,242,215,.25);border-radius:50%;pointer-events:none;transform-style:preserve-3d}
        .orbit-one{width:100%;height:40%;transform:translate(-50%,-50%) rotate(-24deg) rotateY(62deg);border-color:rgba(0,224,246,.48);animation:orbitSpin 22s linear infinite}
        .orbit-two{width:110%;height:58%;transform:translate(-50%,-50%) rotate(61deg) rotateY(58deg);border-color:rgba(0,175,224,.32);animation:orbitSpinReverse 29s linear infinite}
        .orbit-three{width:77%;height:91%;transform:translate(-50%,-50%) rotate(78deg) rotateY(64deg);border-style:dashed;border-color:rgba(145,231,211,.16);animation:orbitSpin 36s linear infinite}
        .orbit-node{position:absolute;z-index:4;pointer-events:none;padding:11px 13px;border:1px solid rgba(133,235,218,.23);border-radius:5px;background:rgba(5,35,44,.78);backdrop-filter:blur(14px);color:#b8e8dc;font-size:8px;letter-spacing:1.1px;box-shadow:0 12px 30px rgba(0,0,0,.18);white-space:nowrap}
        .orbit-node span{display:inline-block;width:6px;height:6px;margin-right:8px;border-radius:50%;background:#9cebd6;box-shadow:0 0 12px #9cebd6}
        .node-one{top:17%;right:1%}.node-two{bottom:21%;right:-1%}.node-three{bottom:13%;left:0}
        .visual-index{position:absolute;bottom:1%;right:3%;font-size:8px;letter-spacing:1.7px;color:#71999a}.visual-index i{display:inline-block;width:28px;height:1px;background:#699a94;vertical-align:middle;margin:0 9px}
        .hero-bottom{position:absolute;bottom:12px;left:clamp(22px,3.3vw,54px);right:clamp(22px,3.3vw,54px);height:76px;border:1px solid rgba(71,197,225,.25);border-radius:42px;display:flex;align-items:center;justify-content:space-around;color:#d8f3f8;font-size:8px;letter-spacing:0;background:rgba(0,19,34,.64);backdrop-filter:blur(18px);box-shadow:0 10px 45px rgba(0,0,0,.18)}
        .feature-ribbon{gap:10px}.ribbon-feature{display:flex;align-items:center;gap:13px;min-width:0;padding:0 clamp(8px,2vw,30px);border-right:1px solid rgba(116,206,224,.34);flex:1}.ribbon-feature:last-child{border:0}.ribbon-icon{font-size:30px;line-height:1;color:#20e4e4;text-shadow:0 0 16px rgba(0,220,242,.6)}.ribbon-feature strong,.ribbon-feature small{display:block;white-space:nowrap}.ribbon-feature strong{font-size:12px;color:#f0fbff}.ribbon-feature small{font-size:10px;color:#a9c8d3;margin-top:4px}
        .intro-section{padding:112px clamp(22px,9vw,145px) 118px;background:#f0f6f3;color:#12323a;position:relative}
        .intro-section .section-kicker{color:#397f77}
        .intro-grid{display:grid;grid-template-columns:1fr .72fr;gap:8%;align-items:end;margin-top:24px}
        .intro-grid h2,.question-copy h2{font-size:clamp(42px,5.3vw,68px);line-height:1.03;letter-spacing:-3.8px;font-weight:520;margin:0;color:#10313a}
        .intro-grid h2 em,.question-copy h2 em{font-family:Georgia,serif;font-weight:400;color:#368e7b}
        .intro-grid p{font-size:14px;line-height:1.9;color:#5e7779;margin:0 0 7px;max-width:450px}
        .feature-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:66px}
        .feature-card{min-height:260px;padding:25px 25px 23px;border:1px solid #d8e6df;background:rgba(255,255,255,.72);border-radius:8px;display:flex;flex-direction:column;transition:transform .25s,box-shadow .25s,border-color .25s}
        .feature-card:hover{transform:translateY(-6px);border-color:#a9d9c8;box-shadow:0 22px 45px rgba(30,83,71,.08)}
        .feature-top{display:flex;align-items:center;justify-content:space-between;color:#78918c;font-size:8px;letter-spacing:1.4px}
        .feature-icon{width:37px;height:37px;border:1px solid #c5ded3;border-radius:50%;display:grid;place-items:center;color:#398d7a;font-size:19px}
        .feature-card h3{font-size:20px;letter-spacing:-.6px;color:#173b41;margin:28px 0 10px}
        .feature-card p{font-size:12px;line-height:1.8;color:#6b8280;margin:0 0 25px}
        .feature-card>a,.feature-card>a:visited{margin-top:auto;color:#267968!important;text-decoration:none;font-size:10px;font-weight:800}.feature-card>a span{margin-left:8px;font-size:15px}
        .question-section{min-height:570px;padding:105px clamp(22px,9vw,145px);display:grid;grid-template-columns:.8fr 1fr;gap:10%;align-items:center;position:relative;overflow:hidden;background:radial-gradient(ellipse at 10% 60%,rgba(37,119,119,.17),transparent 42%),#091d27}
        .question-orb{width:min(34vw,390px);aspect-ratio:1;position:absolute;left:3%;top:12%;border-radius:50%;border:1px solid rgba(132,228,207,.13);display:grid;place-items:center;opacity:.8}
        .question-orb:before,.question-orb:after{content:"";position:absolute;inset:12%;border:1px solid rgba(132,228,207,.16);border-radius:50%;transform:rotateX(68deg) rotateZ(35deg)}
        .question-orb:after{inset:23%;transform:rotateX(68deg) rotateZ(-35deg)}
        .question-orb div{position:absolute;width:10px;height:10px;border-radius:50%;background:#9cebd6;box-shadow:0 0 25px 7px rgba(113,231,199,.4)}
        .question-orb div:nth-child(1){top:17%;left:28%}.question-orb div:nth-child(2){right:13%;top:55%;width:6px;height:6px}.question-orb div:nth-child(3){bottom:17%;left:48%;width:5px;height:5px}
        .question-copy{position:relative;z-index:2}.question-copy .section-kicker{margin-bottom:24px}.question-copy h2{color:#f2f8f5}.question-copy h2 em{color:#9cebd6}
        .question-copy p{max-width:420px;color:#9bb3b4;font-size:13px;line-height:1.9;margin:22px 0 28px}
        .prompt-panel{position:relative;z-index:2;padding:24px;border:1px solid rgba(155,219,205,.2);border-radius:9px;background:linear-gradient(145deg,rgba(20,55,64,.85),rgba(8,29,39,.92));box-shadow:0 30px 90px rgba(0,0,0,.2);backdrop-filter:blur(16px)}
        .prompt-panel-head{display:flex;align-items:center;gap:10px;color:#b7d5ce;font-size:8px;letter-spacing:1.6px;padding-bottom:18px;border-bottom:1px solid rgba(155,219,205,.15)}
        .panel-spark{margin-left:auto;color:#9cebd6;font-size:17px}
        .prompt-item,.prompt-item:visited{color:#d4e5df!important;display:grid;grid-template-columns:32px 1fr 16px;gap:12px;align-items:center;padding:19px 0;border-bottom:1px solid rgba(155,219,205,.12);color:#d4e5df;text-decoration:none;font-size:11px;line-height:1.6;transition:color .2s}
        .prompt-item:hover{color:#a5f0d9}.prompt-number{color:#729b94;font-size:8px;letter-spacing:1px}.prompt-item b{color:#9cebd6;font-size:16px}
        .prompt-foot{padding-top:20px;color:#7da19b;font-size:8px;letter-spacing:1.5px}.prompt-foot i{display:inline-block;width:3px;height:3px;border-radius:50%;background:#9cebd6;margin:0 9px 2px}
        .safety-strip{display:flex;align-items:center;gap:18px;padding:23px clamp(22px,9vw,145px);background:#e8f1ed;color:#466462;border-bottom:1px solid #d3e1db}
        .safety-icon{width:32px;height:32px;flex-shrink:0;border:1px solid #b9d6ca;border-radius:50%;display:grid;place-items:center;color:#398876;font-size:14px}
        .safety-strip p{font-size:10px;line-height:1.7;margin:0}.safety-strip strong{color:#183f42}
        .site-footer{padding:42px clamp(22px,7vw,112px) 20px;background:#05131a}
        .footer-main{display:flex;align-items:center;gap:28px;padding-bottom:32px;border-bottom:1px solid var(--line)}
        .footer-main>p{font-size:11px;color:#779397;margin:0}.footer-cta,.footer-cta:visited{margin-left:auto;color:#a1ead7!important;text-decoration:none;font-size:11px;font-weight:750}
        .footer-bottom{display:flex;align-items:center;justify-content:space-between;gap:20px;padding-top:22px;color:#668286;font-size:8px;letter-spacing:.6px}
        .footer-bottom div{display:flex;gap:22px;flex-wrap:wrap}.footer-bottom a,.footer-bottom a:visited{color:#8ca8a5!important;text-decoration:none}
        @keyframes figureFloat{0%,100%{transform:translateY(0) rotateY(-5deg)}50%{transform:translateY(-13px) rotateY(5deg)}}
        @keyframes auraPulse{0%,100%{opacity:.65;transform:scale(.94)}50%{opacity:1;transform:scale(1.08)}}
        @keyframes orbitSpin{from{rotate:0deg}to{rotate:360deg}}
        @keyframes orbitSpinReverse{from{rotate:360deg}to{rotate:0deg}}
        @media(max-width:1050px){.desktop-nav{gap:14px}.desktop-nav a{font-size:10px}.site-header{padding-left:4%;padding-right:4%}.hero{padding-left:5%;padding-right:5%}.hero-bottom{left:5%;right:5%}.hero-visual{min-height:410px}.node-one{right:-2%}.node-two{right:-4%}}
        @media(max-width:800px){.site-header{height:76px}.desktop-nav{display:none}.hero{height:auto;min-height:0;max-height:none;grid-template-columns:1fr;padding:72px 7% 88px}.hero-copy{padding:0}.hero-visual{height:480px;min-height:420px;width:min(100%,580px);margin:15px auto 0}.hero-bottom{left:7%;right:7%}.bottom-center{display:none}.intro-section{padding:80px 7%}.intro-grid{grid-template-columns:1fr;gap:22px}.feature-grid{margin-top:42px}.question-section{padding:80px 7%;grid-template-columns:1fr;gap:40px}.question-orb{width:55vw;left:auto;right:-15%;top:4%}.question-copy{max-width:560px}.prompt-panel{max-width:650px;width:100%;margin-left:auto}.safety-strip{padding:22px 7%}.site-footer{padding-left:7%;padding-right:7%}}
        @media(max-width:560px){.site-header{padding:0 5%;height:70px}.brand-logo{width:126px;max-height:48px}.header-cta{font-size:10px;padding:11px 12px}.header-cta span{margin-left:5px}.hero{padding:60px 6% 76px}.eyebrow{font-size:8px;letter-spacing:1.2px;line-height:1.6}h1{font-size:clamp(48px,13vw,66px);letter-spacing:-3.8px;margin:25px 0 20px}.hero-lede{font-size:13px;line-height:1.85}.hero-actions{gap:18px;margin-top:27px}.primary-cta{padding:14px 15px;gap:20px;font-size:11px}.secondary-cta{font-size:10px}.trust-row{margin-top:35px}.hero-visual{height:365px;min-height:340px;margin-top:22px;width:100%}.visual-core{width:86%;height:100%}.anatomy-label{font-size:9px;padding:7px 9px;min-height:34px;gap:5px}.organ-symbol{width:15px;height:15px;font-size:13px}.anatomy-label b{font-size:15px}.orbit-node{display:none}.anatomy-label{min-height:32px;padding:6px 8px;font-size:8px;gap:4px}.organ-symbol{width:13px;height:13px;font-size:11px}.anatomy-label b{font-size:14px}.anatomy-label:after{width:14px}.orbit-one{width:105%}.orbit-two{width:115%}.orbit-three{width:92%}.orbit-node{font-size:6px;padding:8px 9px;letter-spacing:.6px}.node-one{top:9%;right:-2%}.node-two{bottom:19%;right:-3%}.node-three{bottom:8%;left:-2%}.visual-index{font-size:6px;right:0;bottom:-2%}.hero-bottom{left:6%;right:6%;height:auto;min-height:70px;padding:12px 8px;flex-wrap:wrap;border-radius:18px}.ribbon-feature{flex:1 1 45%;border-right:0;padding:5px 7px}.ribbon-icon{font-size:21px}.ribbon-feature strong{font-size:9px}.ribbon-feature small{font-size:7px}.intro-section{padding:68px 6% 76px}.section-kicker{font-size:8px;letter-spacing:1.1px;line-height:1.6}.intro-grid{margin-top:20px}.intro-grid h2,.question-copy h2{font-size:clamp(40px,11vw,55px);letter-spacing:-2.5px}.intro-grid p{font-size:13px}.feature-grid{grid-template-columns:1fr;gap:12px;margin-top:34px}.feature-card{min-height:225px;padding:22px}.feature-card h3{margin-top:22px}.question-section{padding:70px 6%;gap:34px}.question-copy .section-kicker{margin-bottom:18px}.question-copy p{font-size:12px}.prompt-panel{padding:18px}.prompt-item{font-size:10px;grid-template-columns:25px 1fr 14px;gap:9px;padding:16px 0}.safety-strip{padding:20px 6%;align-items:flex-start}.safety-strip p{font-size:9px}.site-footer{padding:32px 6% 18px}.footer-main{flex-wrap:wrap;gap:15px}.footer-main>p{width:100%;order:3}.footer-cta{font-size:10px}.footer-bottom{align-items:flex-start;flex-direction:column;gap:14px}.footer-bottom div{gap:14px}}
        @media(prefers-reduced-motion:reduce){:global(html){scroll-behavior:auto}.visual-aura,.visual-core,.orbit{animation:none!important}.primary-cta,.feature-card{transition:none!important}}
      `}</style>
    </main>
  )
}
