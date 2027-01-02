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
          
        </Link>
        <nav className="home-links" aria-label="Explore Medpact Ask">
          <Link href="/find-doctors">Find Doctors</Link>
          <Link href="/find-hospitals">Find Hospitals</Link>
          <Link href="/medical-specialties">Medical Specialties</Link>
        </nav>
      </header>

      <section className="hero">
        <div className="ambient ambient-one" />
        <div className="ambient ambient-two" />
        <div className="grid-plane" />
        <div className="hero-content">
          <div className="eyebrow"><span /> HEALTHCARE, MADE EASIER TO NAVIGATE</div>
          <h1>Your AI-Powered<br />Healthcare Discovery<br /><em>Assistant</em></h1>
          <p>Find the right doctors, hospitals and medical specialties across India. Get trusted guidance for your health concerns in seconds.</p>
          <Link
            href="/chat"
            className="ask-button"
            style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 42, minWidth: 190, padding: "18px 24px", marginTop: 2, background: "linear-gradient(135deg, #a8f0dc, #70cdbb)", color: "#06252b", textDecoration: "none", border: "1px solid rgba(206,255,239,.55)", borderRadius: 9, fontWeight: 800, fontSize: 14, letterSpacing: ".2px", boxShadow: "0 12px 32px rgba(95,209,181,.22)", cursor: "pointer" }}
          >
            Ask Me <span style={{ display: "inline-grid", placeItems: "center", width: 27, height: 27, borderRadius: "50%", background: "rgba(6,37,43,.12)", fontSize: 19 }}>→</span>
          </Link>

        </div>

        <div className="human-aura" aria-label="Translucent medical hologram with illuminated anatomical details">
          <div className="aura-glow" />
          <img
            className="medical-hologram"
            src="/medpact-medical-anatomy.png"
            alt="Glowing translucent human medical hologram with illuminated anatomical organs"
            fetchPriority="high"
          />
          <Link href="/find-doctors" className="holo-link holo-doctors"><span aria-hidden="true">♙</span>Find<br />Doctors</Link>
          <Link href="/find-hospitals" className="holo-link holo-hospitals"><span aria-hidden="true">✚</span>Find<br />Hospitals</Link>
          <Link href="/medical-specialties" className="holo-link holo-specialties"><span aria-hidden="true">⌕</span>Explore<br />Specialties</Link>
          <Link href="/chat" className="holo-link holo-guidance"><span aria-hidden="true">✧</span>Get<br />Guidance</Link>
        </div>

        <div className="bottom-line"><span>MEDPACT ASK</span><span>START WITH A QUESTION. MOVE FORWARD WITH CLARITY.</span><span>01 — DISCOVER</span></div>
      </section>
      <footer className="seo-footer" aria-label="Healthcare information">
        <Link href="/medical-specialties">Explore medical specialties</Link>
      </footer>

      <style jsx>{`
        :global(*){box-sizing:border-box}
        :global(html),:global(body){margin:0;min-height:100%;background:#061820}
        :global(body){font-family:Arial,Helvetica,sans-serif}
        .ask-home{min-height:100vh;background:#061820;color:#f3faf7;overflow:hidden;position:relative}
        .home-nav{height:82px;padding:0 7%;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #dbe6ee;background:#fff;box-shadow:0 8px 24px rgba(4,32,52,.08);position:relative;z-index:5}
        .brand{display:flex;align-items:center;gap:12px;color:#f5fbf8;text-decoration:none;font-size:22px;font-weight:750;letter-spacing:-1px}
        .brand-accent{color:#8be1ce;font-weight:400}
        .brand small{display:block;font-size:7px;letter-spacing:2px;color:#78999a;margin-top:6px}
        .brand-mark{width:35px;height:35px;border:1px solid #4d988e;border-radius:11px;padding:7px;display:grid;grid-template-columns:1fr 1fr;gap:3px;transform:rotate(-8deg)}
        .brand-mark i{background:#8be1ce;border-radius:2px}.brand-mark i:nth-child(2),.brand-mark i:nth-child(3){opacity:.45}
        .home-links{display:flex;align-items:center;gap:clamp(20px,4vw,58px)}
        .home-links a{color:#193a50;text-decoration:none;font-size:14px;font-weight:600;transition:color .2s}
        .home-links a:hover{color:#0aa7a2}
        .nav-note{font-size:10px;color:#37647e;letter-spacing:.8px}
        .hero{min-height:calc(100vh - 82px);display:grid;grid-template-columns:minmax(0,1fr) minmax(360px,.9fr);align-items:center;gap:3%;position:relative;padding:55px 7% 90px;isolation:isolate}
        .grid-plane{position:absolute;inset:0;z-index:-2;opacity:.16;background-image:linear-gradient(rgba(129,201,189,.12) 1px,transparent 1px),linear-gradient(90deg,rgba(129,201,189,.12) 1px,transparent 1px);background-size:70px 70px;mask-image:radial-gradient(ellipse at 72% 48%,#000,transparent 70%)}
        .ambient{position:absolute;border-radius:50%;filter:blur(5px);z-index:-1;pointer-events:none}
        .ambient-one{width:650px;height:650px;right:0;top:0;background:radial-gradient(circle,rgba(40,154,139,.13),transparent 68%)}
        .ambient-two{width:450px;height:450px;left:-200px;bottom:-250px;background:radial-gradient(circle,rgba(34,91,116,.2),transparent 70%)}
        .hero-content{max-width:700px;position:relative;z-index:2;padding-bottom:20px}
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

        .human-aura{height:min(650px,74vh);min-height:470px;position:relative;display:grid;place-items:center;perspective:1100px;isolation:isolate}
        .medical-hologram{position:relative;z-index:2;width:min(100%,610px);height:100%;object-fit:contain;filter:drop-shadow(0 0 26px rgba(74,226,205,.25));animation:hologramFloat 7s ease-in-out infinite}
        .holo-link{position:absolute;z-index:4;width:96px;min-height:86px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;padding:10px 8px;border:1px solid rgba(92,235,231,.55);border-radius:15px;background:rgba(3,35,48,.82);backdrop-filter:blur(12px);color:#e2fbff;text-align:center;text-decoration:none;font-size:12px;line-height:1.3;box-shadow:0 0 20px rgba(36,213,218,.12);transition:transform .2s,background .2s,box-shadow .2s}
        .holo-link:hover{transform:translateY(-3px);background:rgba(8,67,78,.94);box-shadow:0 0 28px rgba(36,213,218,.28)}
        .holo-link span{font-size:27px;line-height:1;color:#9af8ff;text-shadow:0 0 14px rgba(86,236,241,.65)}
        .holo-doctors{top:17%;left:4%}.holo-hospitals{top:20%;right:3%}.holo-specialties{bottom:30%;left:0}.holo-guidance{bottom:27%;right:0}
        @keyframes hologramFloat{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-10px) scale(1.012)}}

        .aura-glow{position:absolute;width:82%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,rgba(68,208,176,.24),rgba(26,111,123,.12) 42%,transparent 72%);filter:blur(15px);animation:glowPulse 5s ease-in-out infinite}
        .human-stage{position:relative;width:58%;height:88%;display:grid;place-items:center;z-index:2;transform-style:preserve-3d;animation:bodyFloat 7s ease-in-out infinite}
        .human-backlight{position:absolute;inset:8% -30%;border-radius:50%;background:radial-gradient(ellipse,rgba(131,242,215,.23),rgba(40,136,147,.1) 42%,transparent 70%);filter:blur(16px)}
        .human-figure{position:relative;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 0 20px rgba(108,237,204,.28));animation:bodyTurn 12s ease-in-out infinite}
        .aura-ring{position:absolute;left:50%;top:50%;border:1px solid rgba(148,242,215,.35);border-radius:50%;transform-style:preserve-3d;pointer-events:none}
        .ring-one{width:92%;height:38%;transform:translate(-50%,-50%) rotate(-24deg) rotateY(62deg);box-shadow:0 0 24px rgba(91,220,190,.12);animation:ringSpin 15s linear infinite}
        .ring-two{width:105%;height:57%;transform:translate(-50%,-50%) rotate(61deg) rotateY(58deg);border-color:rgba(114,202,211,.27);animation:ringSpinReverse 19s linear infinite}
        .ring-three{width:78%;height:92%;transform:translate(-50%,-50%) rotate(78deg) rotateY(64deg);border-style:dashed;border-color:rgba(145,231,211,.2);animation:ringSpin 26s linear infinite}
        .aura-particles{position:absolute;inset:8%;z-index:3;animation:particleOrbit 22s linear infinite}
        .aura-particles i{position:absolute;width:7px;height:7px;border-radius:50%;background:#c4ffeb;box-shadow:0 0 18px 5px rgba(117,239,205,.42)}
        .aura-particles i:nth-child(1){left:12%;top:26%}.aura-particles i:nth-child(2){right:9%;top:34%;width:5px;height:5px}.aura-particles i:nth-child(3){left:23%;bottom:12%;width:4px;height:4px}.aura-particles i:nth-child(4){right:20%;bottom:18%;width:8px;height:8px}.aura-particles i:nth-child(5){left:52%;top:4%;width:4px;height:4px}
        .aura-caption{position:absolute;bottom:2%;left:0;right:0;text-align:center;color:#70999a;font-size:8px;letter-spacing:2px}
        .aura-caption span{display:inline-block;width:6px;height:6px;border-radius:50%;background:#8be1ce;box-shadow:0 0 12px #8be1ce;margin:0 9px 1px 0}
        @keyframes bodyFloat{0%,100%{transform:translateY(0) rotateY(-8deg)}50%{transform:translateY(-13px) rotateY(8deg)}}
        @keyframes bodyTurn{0%,100%{transform:rotateY(-13deg) scaleX(1)}50%{transform:rotateY(13deg) scaleX(.96)}}
        @keyframes ringSpin{from{rotate:0deg}to{rotate:360deg}}
        @keyframes ringSpinReverse{from{rotate:360deg}to{rotate:0deg}}
        @keyframes particleOrbit{to{transform:rotate(360deg)}}
        @keyframes glowPulse{0%,100%{opacity:.65;transform:scale(.94)}50%{opacity:1;transform:scale(1.08)}}
        .bottom-line{position:absolute;bottom:0;left:7%;right:7%;height:64px;border-top:1px solid rgba(143,221,217,.2);display:flex;align-items:center;justify-content:space-around;color:#c1e8ec;font-size:11px;letter-spacing:.2px}
        .bottom-line span{display:flex;align-items:center;gap:10px}
        .bottom-line span::before{content:"";width:18px;height:18px;border:1px solid #77ddde;border-radius:50%;box-shadow:0 0 14px rgba(66,221,219,.45)}
        .seo-footer{display:flex;justify-content:center;flex-wrap:wrap;gap:22px;padding:20px 24px 28px;background:#071d25;border-top:1px solid rgba(190,235,224,.08)}
        .seo-footer a{color:#91b7b3;text-decoration:none;font-size:11px;letter-spacing:.2px}
        .seo-footer a:hover{color:#a8f0dc;text-decoration:underline}
        .bottom-line span:nth-child(2),.bottom-line span:nth-child(3){display:flex}
        @keyframes float{0%,100%{transform:translateY(0) rotate(-24deg) rotateY(-18deg)}50%{transform:translateY(-16px) rotate(-19deg) rotateY(-8deg)}}
        @keyframes orbit{to{transform:rotate(335deg)}}
        @media(max-width:850px){.holo-link{width:78px;min-height:72px;font-size:10px}.holo-link span{font-size:22px}.home-links{gap:18px}.home-links a{font-size:12px}.hero{grid-template-columns:1fr;padding:65px 8% 85px}.hero-content{margin:0;width:100%;text-align:left}.eyebrow{justify-content:flex-start}.hero-content p{margin-left:0;margin-right:0}.human-aura{height:430px;min-height:390px;width:min(100%,560px);margin:15px auto 0}}
        @media(max-width:520px){.holo-link{width:68px;min-height:62px;font-size:9px;padding:6px}.holo-link span{font-size:18px}.home-nav{height:70px;padding:0 6%}.home-links{gap:10px}.home-links a{font-size:9px}.bottom-line{height:48px}.bottom-line span{font-size:8px}.bottom-line span:nth-child(3){display:none}.nav-note{display:none}.hero{min-height:calc(100vh - 70px);padding:52px 6% 80px}.hero-content h1{font-size:clamp(43px,11vw,57px);letter-spacing:-2.8px}.hero-content p{font-size:13px}.human-aura{height:350px;min-height:320px;margin-top:8px}.bottom-line{left:6%;right:6%;font-size:7px}}
        @media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;scroll-behavior:auto!important;transition-duration:.01ms!important}}
      `}</style>
    </main>
  )
}
