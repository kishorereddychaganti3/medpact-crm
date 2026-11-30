"use client"

import Link from "next/link"

export default function AskHomePage() {
  return (
    <main className="ask-home">
      <header className="home-nav">
        <Link
          href="/"
          aria-label="Medpact Ask home"
          style={{ display: "flex", alignItems: "center", gap: 10, color: "#f5fbf8", textDecoration: "none", fontSize: 19, fontWeight: 750, letterSpacing: "-.7px", whiteSpace: "nowrap", flexShrink: 0 }}
        >
          <img src="/medpact-recruitment-logo.png" alt="Medpact Healthcare Private Limited" width="190" height="76" style={{ objectFit: "contain", display: "block", width: "clamp(150px, 17vw, 190px)", height: "auto", maxHeight: 66, flexShrink: 0 }} />
          <span style={{ display: "block", lineHeight: 1.1, color: "#f5fbf8", textDecoration: "none" }}>medpact<span style={{ color: "#8be1ce", fontWeight: 400 }}>ask</span><small style={{ display: "block", fontSize: 7, letterSpacing: 1.7, color: "#9ab8b2", marginTop: 5, whiteSpace: "nowrap" }}>HEALTHCARE DISCOVERY</small></span>
        </Link>
        <span className="nav-note">A clearer way to navigate healthcare</span>
      </header>

      <section className="hero">
        <div className="ambient ambient-one" />
        <div className="ambient ambient-two" />
        <div className="grid-plane" />
        <div className="hero-content">
          <div className="eyebrow"><span /> HEALTHCARE, MADE EASIER TO NAVIGATE</div>
          <h1>Every health journey<br />begins with a <em>question.</em></h1>
          <p>Tell us what kind of care you’re looking for. Let’s help you find a clearer direction.</p>
          <Link
            href="/chat"
            className="ask-button"
            style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 42, minWidth: 190, padding: "18px 24px", marginTop: 2, background: "linear-gradient(135deg, #a8f0dc, #70cdbb)", color: "#06252b", textDecoration: "none", border: "1px solid rgba(206,255,239,.55)", borderRadius: 9, fontWeight: 800, fontSize: 14, letterSpacing: ".2px", boxShadow: "0 12px 32px rgba(95,209,181,.22)", cursor: "pointer" }}
          >
            Ask Me <span style={{ display: "inline-grid", placeItems: "center", width: 27, height: 27, borderRadius: "50%", background: "rgba(6,37,43,.12)", fontSize: 19 }}>↗</span>
          </Link>
          <div className="language-note">ENGLISH <b>·</b> తెలుగు <b>·</b> हिन्दी</div>
        </div>

        <div className="artwork" aria-hidden="true">
          <div className="halo halo-a" />
          <div className="halo halo-b" />
          <div className="halo halo-c" />
          <div className="orb">
            <div className="orb-glass"><span>+</span></div>
            <div className="orb-shine" />
          </div>
          <div className="orbit-dot dot-a" />
          <div className="orbit-dot dot-b" />
          <div className="orbit-dot dot-c" />
          <div className="float-label label-a"><span className="pulse" /> SPECIALIST DISCOVERY</div>
          <div className="float-label label-b">✧ <span>BETTER-INFORMED CHOICES</span></div>
          <div className="float-label label-c">⌖ <span>CARE THAT FITS YOUR NEEDS</span></div>
          <div className="art-caption">A HUMAN-CENTRED HEALTHCARE GUIDE</div>
        </div>
        <div className="bottom-line"><span>MEDPACT ASK</span><span>START WITH A QUESTION. MOVE FORWARD WITH CLARITY.</span><span>01 — DISCOVER</span></div>
      </section>

      <style jsx>{`
        :global(*){box-sizing:border-box}
        :global(html),:global(body){margin:0;min-height:100%;background:#061820}
        :global(body){font-family:Arial,Helvetica,sans-serif}
        .ask-home{min-height:100vh;background:#061820;color:#f3faf7;overflow:hidden;position:relative}
        .home-nav{height:82px;padding:0 7%;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(190,235,224,.1);position:relative;z-index:5}
        .brand{display:flex;align-items:center;gap:12px;color:#f5fbf8;text-decoration:none;font-size:22px;font-weight:750;letter-spacing:-1px}
        .brand-accent{color:#8be1ce;font-weight:400}
        .brand small{display:block;font-size:7px;letter-spacing:2px;color:#78999a;margin-top:6px}
        .brand-mark{width:35px;height:35px;border:1px solid #4d988e;border-radius:11px;padding:7px;display:grid;grid-template-columns:1fr 1fr;gap:3px;transform:rotate(-8deg)}
        .brand-mark i{background:#8be1ce;border-radius:2px}.brand-mark i:nth-child(2),.brand-mark i:nth-child(3){opacity:.45}
        .nav-note{font-size:10px;color:#779397;letter-spacing:1px}
        .hero{min-height:calc(100vh - 82px);display:grid;grid-template-columns:1fr 1fr;align-items:center;position:relative;padding:55px 8% 90px;isolation:isolate}
        .grid-plane{position:absolute;inset:0;z-index:-2;opacity:.18;background-image:linear-gradient(rgba(129,201,189,.12) 1px,transparent 1px),linear-gradient(90deg,rgba(129,201,189,.12) 1px,transparent 1px);background-size:70px 70px;mask-image:radial-gradient(ellipse at 70% 48%,#000,transparent 72%)}
        .ambient{position:absolute;border-radius:50%;filter:blur(5px);z-index:-1;pointer-events:none}
        .ambient-one{width:650px;height:650px;right:0;top:0;background:radial-gradient(circle,rgba(40,154,139,.19),transparent 68%)}
        .ambient-two{width:450px;height:450px;left:-200px;bottom:-250px;background:radial-gradient(circle,rgba(34,91,116,.2),transparent 70%)}
        .hero-content{max-width:610px;position:relative;z-index:2;padding-bottom:20px}
        .eyebrow{font-size:9px;letter-spacing:2.3px;color:#8bd9c8;font-weight:700;display:flex;align-items:center;gap:10px;margin-bottom:31px}
        .eyebrow span,.pulse{width:7px;height:7px;border-radius:50%;background:#8be1ce;box-shadow:0 0 15px #8be1ce}
        h1{font-size:clamp(48px,5.8vw,78px);font-weight:500;line-height:1.04;letter-spacing:-4.5px;margin:0;color:#f3faf7}
        h1 em{font-family:Georgia,serif;font-weight:400;color:#91e2cf}
        .hero-content p{max-width:440px;font-size:15px;line-height:1.9;color:#9ab2b2;margin:27px 0 34px}
        .ask-button{display:inline-flex;align-items:center;gap:48px;padding:17px 22px;background:#a1ead7;color:#08252b;text-decoration:none;border-radius:6px;font-weight:750;font-size:13px;box-shadow:0 10px 35px rgba(95,209,181,.12);transition:transform .2s,box-shadow .2s}
        .ask-button:hover{transform:translateY(-3px);box-shadow:0 15px 40px rgba(95,209,181,.25)}
        .ask-button span{font-size:18px}
        .language-note{margin-top:34px;color:#6e9293;font-size:9px;letter-spacing:1.7px}.language-note b{color:#8be1ce;margin:0 8px}
        .artwork{height:min(620px,70vh);min-height:430px;position:relative;display:grid;place-items:center;perspective:1000px}
        .halo{position:absolute;border:1px solid rgba(142,226,208,.22);border-radius:50%;transform:rotate(-25deg)}
        .halo-a{width:92%;height:39%;animation:orbit 28s linear infinite}
        .halo-b{width:76%;height:64%;transform:rotate(55deg);border-color:rgba(142,226,208,.16);animation:orbit 34s linear infinite reverse}
        .halo-c{width:105%;height:78%;transform:rotate(-65deg);border-style:dashed;border-color:rgba(142,226,208,.1)}
        .orb{width:clamp(190px,23vw,290px);aspect-ratio:1;border-radius:37% 63% 58% 42%/44% 39% 61% 56%;position:relative;z-index:2;transform:rotate(-24deg) rotateY(-18deg);background:linear-gradient(145deg,#d4fff0 0%,#78d9c0 28%,#287f82 63%,#123d50 100%);box-shadow:inset -27px -30px 55px rgba(0,20,32,.55),inset 17px 15px 34px rgba(255,255,255,.52),0 50px 110px rgba(35,188,158,.24);animation:float 8s ease-in-out infinite}
        .orb:before{content:"";position:absolute;inset:13px;border:1px solid rgba(255,255,255,.42);border-radius:inherit}
        .orb-glass{position:absolute;inset:18%;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 32% 25%,rgba(255,255,255,.75),rgba(126,224,199,.25) 30%,rgba(3,47,61,.78) 78%);box-shadow:inset 0 0 45px rgba(0,20,30,.45)}
        .orb-glass span{font-size:clamp(70px,9vw,110px);font-weight:200;color:#e1fff4;text-shadow:0 0 35px rgba(191,255,232,.9);transform:rotate(24deg)}
        .orb-shine{position:absolute;width:35%;height:18%;top:13%;left:17%;background:rgba(255,255,255,.45);filter:blur(18px);border-radius:50%;transform:rotate(-30deg)}
        .orbit-dot{position:absolute;width:9px;height:9px;border-radius:50%;background:#b6f9e3;box-shadow:0 0 20px 5px rgba(139,225,206,.5);z-index:3}
        .dot-a{top:18%;left:25%}.dot-b{right:8%;top:53%;width:6px;height:6px}.dot-c{bottom:15%;left:45%;width:5px;height:5px}
        .float-label{position:absolute;z-index:4;border:1px solid rgba(178,233,219,.2);border-radius:7px;padding:12px 15px;background:rgba(10,43,51,.78);backdrop-filter:blur(12px);font-size:8px;letter-spacing:1.3px;color:#b9d8d0;box-shadow:0 14px 35px rgba(0,0,0,.18);display:flex;align-items:center;gap:10px}
        .label-a{top:13%;right:7%}.label-b{bottom:20%;right:1%}.label-c{bottom:13%;left:2%}
        .label-b:first-letter,.label-c:first-letter{color:#91e2cf}
        .pulse{width:6px;height:6px}
        .art-caption{position:absolute;bottom:2%;right:0;color:#547b7d;font-size:7px;letter-spacing:2px}
        .bottom-line{position:absolute;bottom:0;left:7%;right:7%;height:52px;border-top:1px solid rgba(255,255,255,.1);display:flex;align-items:center;justify-content:space-between;color:#648487;font-size:8px;letter-spacing:1.5px}
        .bottom-line span:nth-child(2){color:#9ab2ae;letter-spacing:.6px}
        @keyframes float{0%,100%{transform:translateY(0) rotate(-24deg) rotateY(-18deg)}50%{transform:translateY(-16px) rotate(-19deg) rotateY(-8deg)}}
        @keyframes orbit{to{transform:rotate(335deg)}}
        @media(max-width:850px){.hero{grid-template-columns:1fr;padding:65px 8% 85px}.hero-content{margin:auto;width:100%;text-align:center}.eyebrow{justify-content:center}.hero-content p{margin-left:auto;margin-right:auto}.artwork{height:440px;min-height:0;margin-top:8px}.bottom-line span:nth-child(2){display:none}}
        @media(max-width:520px){.home-nav{height:70px;padding:0 6%}.nav-note{display:none}.brand{font-size:19px}.hero{min-height:calc(100vh - 70px);padding:62px 6% 80px}.hero-content h1{font-size:clamp(43px,11vw,57px);letter-spacing:-2.8px}.hero-content p{font-size:13px}.artwork{height:340px;margin:0 -25px}.orb{width:185px}.label-a{right:0;top:10%}.label-b{right:-1%;bottom:17%}.label-c{left:0;bottom:8%}.float-label{font-size:6px;padding:9px 10px}.bottom-line{left:6%;right:6%;font-size:7px}}
        @media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;scroll-behavior:auto!important;transition-duration:.01ms!important}}
      `}</style>
    </main>
  )
}
