"use client"

import Link from "next/link"
import SpecialtyExplorer from "./SpecialtyExplorer"

export default function MedicalSpecialtiesPageClient() {
  return (
    <main className="specialties-page">
      <header className="specialties-header">
        <Link href="/" className="specialties-brand" aria-label="Medpact Ask home"><img src="/medpact-recruitment-logo.png" alt="Medpact Healthcare" width="220" height="72"/></Link>
        <nav aria-label="Main navigation"><Link href="/" className="home-tab" style={{display:"inline-flex",alignItems:"center",justifyContent:"center",minWidth:"86px",padding:"12px 24px",border:"1px solid #5af5ed",borderRadius:"999px",background:"linear-gradient(115deg,#087f8b 0%,#0871a1 100%)",color:"#ffffff",WebkitTextFillColor:"#ffffff",textDecoration:"none",fontSize:"13px",fontWeight:800,lineHeight:1.2,boxShadow:"0 0 0 3px rgba(30,224,222,.12),0 7px 24px rgba(0,205,220,.25)"}}>Home</Link></nav>
      </header>
      <section className="specialties-hero">
        <div className="hero-glow" />
        <div className="specialties-hero-inner">
          <div className="breadcrumbs"><Link href="/">Home</Link><span>/</span><span>Medical specialties</span></div>
          <span className="specialties-eyebrow"><i/> YOUR GUIDE TO MEDICAL CARE</span>
          <h1>Find the right <em>specialist.</em><br/>Understand your options.</h1>
          <p>Explore medical specialties by name or area of care. Learn what each specialist focuses on, then ask Medpact when you need help deciding where to begin.</p>
          <div className="hero-facts"><span><b>49</b> specialties to explore</span><i/><span>Search by body system or care area</span></div>
        </div>
        <div className="hero-orbit orbit-a"/><div className="hero-orbit orbit-b"/>
      </section>
      <SpecialtyExplorer />
      <footer className="specialties-footer"><span>MEDPACT HEALTHCARE INTELLIGENCE</span><p>Information is educational and does not replace assessment by a qualified healthcare professional.</p></footer>
      <style jsx>{`
        .specialties-page{min-height:100vh;background:radial-gradient(ellipse at 50% 0%,#0c3445 0%,#061923 54%,#04131d 100%);color:#eef9fb;font-family:Arial,Helvetica,sans-serif;overflow:hidden}
        .specialties-header{height:88px;padding:0 clamp(22px,5vw,76px);display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(103,205,219,.16);background:rgba(2,16,25,.72);position:relative;z-index:5;backdrop-filter:blur(16px)}
        .specialties-brand img{display:block;width:220px;height:72px;object-fit:contain;object-position:left center;mix-blend-mode:normal;background:transparent}
        .specialties-header nav{display:flex;align-items:center;gap:clamp(16px,2.8vw,38px)}.specialties-header nav a{color:#ffffff!important;text-decoration:none;font-size:13px;font-weight:700;line-height:1.2}.specialties-header nav a:hover{color:#8cf6ed!important}.specialties-header nav a.home-tab,.specialties-header nav a.home-tab:link,.specialties-header nav a.home-tab:visited{display:inline-flex;align-items:center;justify-content:center;padding:11px 22px;border:1px solid #42e8e5;border-radius:999px;background:linear-gradient(110deg,#087f8b,#075b78);color:#ffffff!important;-webkit-text-fill-color:#ffffff!important;text-decoration:none!important;font-size:13px!important;font-weight:750!important;line-height:1.2;min-width:82px;text-align:center;box-shadow:0 0 18px rgba(36,224,225,.24)}
        .specialties-hero{position:relative;isolation:isolate;overflow:hidden;padding:55px 24px 46px;border-bottom:1px solid rgba(87,195,210,.13);background:linear-gradient(110deg,rgba(2,17,27,.97),rgba(4,36,50,.9) 62%,rgba(0,91,111,.22))}
        .specialties-hero-inner{position:relative;z-index:2;max-width:1184px;margin:0 auto}.breadcrumbs{display:flex;gap:10px;align-items:center;color:#7f9faa;font-size:11px;margin-bottom:32px}.breadcrumbs a{color:#93b8c3;text-decoration:none}.specialties-eyebrow{display:flex;align-items:center;gap:10px;color:#8ee8de;font-size:10px;font-weight:800;letter-spacing:2px}.specialties-eyebrow i{width:7px;height:7px;border-radius:50%;background:#4df1e7;box-shadow:0 0 13px #39e7e5}
        .specialties-hero h1{font-size:clamp(42px,6vw,76px);line-height:1.02;letter-spacing:-.065em;font-weight:720;margin:22px 0 20px;max-width:900px;color:#f3fbff}.specialties-hero h1 em{font-style:normal;color:#35e5e4;text-shadow:0 0 32px rgba(20,220,225,.2)}.specialties-hero p{max-width:700px;color:#afc7d0;font-size:16px;line-height:1.8;margin:0}
        .hero-facts{display:flex;align-items:center;gap:18px;flex-wrap:wrap;margin-top:28px;color:#a5c2cc;font-size:11px}.hero-facts b{font-size:17px;color:#51eee7;margin-right:5px}.hero-facts i{height:15px;width:1px;background:rgba(121,202,212,.25)}
        .hero-glow{position:absolute;z-index:0;width:560px;height:560px;right:-70px;top:-280px;border-radius:50%;background:radial-gradient(circle,rgba(0,205,218,.2),transparent 68%);filter:blur(8px)}.hero-orbit{position:absolute;border:1px solid rgba(57,217,225,.13);border-radius:50%;pointer-events:none}.orbit-a{width:600px;height:250px;right:-100px;top:30px;transform:rotate(-23deg)}.orbit-b{width:430px;height:430px;right:5%;top:-200px;border-style:dashed}
        .specialties-footer{border-top:1px solid rgba(99,192,204,.16);padding:28px clamp(22px,5vw,76px) 22px;display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap;color:#7396a2;font-size:9px;letter-spacing:1.5px}.specialties-footer nav{display:flex;gap:20px;flex-wrap:wrap}.specialties-footer nav a{color:#a9c7d0;text-decoration:none;font-size:11px;letter-spacing:0}.specialties-footer p{width:100%;margin:0;color:#6f8c96;font-size:10px;letter-spacing:0}
        @media(max-width:720px){.specialties-header{height:72px;padding:0 17px}.specialties-brand img{width:165px;height:56px}.specialties-header nav{gap:12px}.specialties-header nav a{font-size:12px}.specialties-header nav a:not(.header-ask){display:none}.specialties-hero{padding:36px 20px 32px}.breadcrumbs{margin-bottom:24px}.specialties-hero p{font-size:14px}.hero-facts{gap:10px}.hero-facts i{display:none}.specialties-footer{padding:24px 20px}.specialties-footer nav{gap:13px}}
      `}</style>
    </main>
  )
}
