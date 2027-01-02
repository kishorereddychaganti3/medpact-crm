"use client"

import Link from "next/link"
import { useEffect, useState } from "react"

const copy = {
  English: {
    greeting: "Hello. How can I help you navigate your healthcare journey?",
    intro: "Tell me what kind of care you are looking for. You can mention a treatment, a medical concern, a doctor or a hospital, and the city you prefer.",
    placeholder: "Describe the care you’re looking for…",
    note: "Medpact Ask helps with healthcare discovery. It does not diagnose conditions or replace a qualified medical professional.",
    suggestions: ["I need an orthopedic specialist in Vijayawada", "Which specialist treats frequent headaches?", "I’m looking for a cardiac hospital"]
  },
  తెలుగు: {
    greeting: "నమస్కారం. మీ ఆరోగ్య అవసరాలకు సరైన దిశను కనుగొనడంలో నేను ఎలా సహాయపడగలను?",
    intro: "మీకు ఎలాంటి వైద్య సేవలు కావాలో మీ మాటల్లో చెప్పండి. చికిత్స, వైద్య విభాగం, డాక్టర్ లేదా ఆసుపత్రి గురించి అడగవచ్చు.",
    placeholder: "మీకు కావాల్సిన వైద్య సేవల గురించి వివరించండి…",
    note: "Medpact Ask వైద్య సేవలు, వైద్యులు మరియు ఆసుపత్రులను కనుగొనడంలో సహాయపడుతుంది. ఇది వ్యాధి నిర్ధారణ చేయదు.",
    suggestions: ["విజయవాడలో ఆర్థోపెడిక్ డాక్టర్ కావాలి", "తరచుగా తలనొప్పి వస్తే ఏ వైద్యుడిని సంప్రదించాలి?", "కార్డియాక్ ఆసుపత్రి కోసం చూస్తున్నాను"]
  },
  हिन्दी: {
    greeting: "नमस्ते। आपकी स्वास्थ्य संबंधी ज़रूरतों के लिए सही दिशा खोजने में मैं कैसे मदद कर सकता हूँ?",
    intro: "बताइए कि आप किस तरह की चिकित्सा सेवा खोज रहे हैं। आप उपचार, विशेषज्ञ, डॉक्टर या अस्पताल के बारे में पूछ सकते हैं।",
    placeholder: "बताइए कि आप किस तरह की चिकित्सा सेवा खोज रहे हैं…",
    note: "Medpact Ask डॉक्टरों और अस्पतालों की जानकारी खोजने में मदद करता है। यह बीमारी का निदान नहीं करता।",
    suggestions: ["विजयवाड़ा में ऑर्थोपेडिक विशेषज्ञ चाहिए", "बार-बार सिरदर्द होने पर किस विशेषज्ञ से मिलें?", "मुझे हृदय रोग का अस्पताल चाहिए"]
  }
}

export default function AskChatPage() {
  const [language, setLanguage] = useState("English")
  const [question, setQuestion] = useState("")
  const [messages, setMessages] = useState([])
  const [showNotice, setShowNotice] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [sendError, setSendError] = useState("")

  useEffect(() => {
    const part = new URLSearchParams(window.location.search).get("part")?.trim()
    if (!part) return
    const bodyPart = part.replace(/&/g, "and").toLowerCase()
    setQuestion(`I’m looking for guidance about my ${bodyPart}. Which type of doctor should I consult?`)
  }, [])
  const t = copy[language]

  function startNewConversation() {
    setMessages([])
    setQuestion("")
    setShowNotice(false)
  }

  async function sendMessage(value = question) {
    const clean = value.trim()
    if (!clean || isLoading) return
    const previousMessages = messages
    setMessages((current) => [...current, { role: "user", text: clean }])
    setQuestion("")
    setSendError("")
    setIsLoading(true)
    try {
      const response = await fetch("/api/ask/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: clean,
          language,
          history: previousMessages.map((item) => ({ role: item.role, content: item.text }))
        })
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || "Unable to send your message.")
      setMessages((current) => [...current, { role: "assistant", text: data.reply }])
      setShowNotice(false)
    } catch (error) {
      setSendError(error.message || "Something went wrong. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="chat-app">
      <aside className="sidebar">
        <Link href="/" className="brand" aria-label="Medpact home"><img src="/medpact-recruitment-logo.png" alt="Medpact Healthcare Private Limited" width="190" height="76" /></Link>
        <button type="button" className="new-chat" onClick={startNewConversation}>＋ <span>New conversation</span></button>
        <div className="side-caption">YOUR HEALTHCARE JOURNEY</div>
        <div className="side-info"><span className="side-icon">✧</span><p>Start with a question. Explore the right direction for your care.</p></div>
        <div className="sidebar-bottom"><span className="status-dot" /> Discovery assistant preview</div>
      </aside>

      <section className="conversation">
        <header className="chat-header">
          <span className="mobile-brand"><img src="/medpact-recruitment-logo.png" alt="Medpact Healthcare Private Limited" width="150" height="56" /></span>
          <div className="header-title"><span className="live-dot" /> YOUR HEALTHCARE ASSISTANT</div>
          <label className="language-picker"><span className="sr-only">Choose language</span><select value={language} onChange={(e) => setLanguage(e.target.value)}><option>English</option><option>తెలుగు</option><option>हिन्दी</option></select></label>
        </header>

        <div className="message-area">
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="welcome-orb"><span>+</span></div>
              <div className="welcome-kicker">A CLEARER WAY TO FIND CARE</div>
              <h1>{t.greeting}</h1>
              <p>{t.intro}</p>
              <div className="suggestions">{t.suggestions.map((item) => <button key={item} onClick={() => sendMessage(item)}>{item}<span>↗</span></button>)}</div>
            </div>
          ) : (
            <div className="thread">
              <div className="thread-greeting"><span className="assistant-avatar">✧</span><div><b>Medpact Ask</b><p>{t.greeting}</p></div></div>
              {messages.map((message, index) => (
                message.role === "user"
                  ? <div className="user-message" key={index}><span>{message.text}</span></div>
                  : <div className="preview-response" key={index}><span className="assistant-avatar">✧</span><div><b>Medpact Ask</b><p>{message.text}</p></div></div>
              ))}
              {isLoading && <div className="preview-response"><span className="assistant-avatar">✧</span><div><b>Medpact Ask</b><p>Thinking through your healthcare question…</p></div></div>}{sendError && <div className="send-error" role="alert">{sendError}</div>}{showNotice && <div className="preview-response"><span className="assistant-avatar">✧</span><div><b>Medpact Ask — preview</b><p>The AI service is not configured yet. Please try again later.</p></div></div>}
            </div>
          )}
        </div>

        <div className="composer-wrap">
          <form className="composer" onSubmit={(e) => { e.preventDefault(); sendMessage() }}>
            <textarea value={question} onChange={(e) => setQuestion(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage() } }} placeholder={t.placeholder} rows={2} aria-label={t.placeholder} />
            <div className="composer-bottom"><span>↵ Enter to send · Shift + Enter for a new line</span><button type="submit" disabled={!question.trim() || isLoading} aria-label="Send message">{isLoading ? "…" : "↑"}</button></div>
          </form>
          <p className="disclaimer">{t.note}</p><p className="whatsapp-support"><a href="https://wa.me/919542888891?text=Hello%20Medpact%2C%20I%20would%20like%20help%20with%20Medpact%20Ask." target="_blank" rel="noopener noreferrer">Need assistance? WhatsApp Medpact ↗</a></p><p className="emergency-note">Medical emergency? Call <b>112</b> in India or visit the nearest emergency department. Do not wait for an online response.</p>
        </div>
      </section>

      <style jsx>{`
        :global(*){box-sizing:border-box}:global(html),:global(body){margin:0;min-height:100%;background:#f7f9f8}:global(body){font-family:Arial,Helvetica,sans-serif}
        .chat-app{min-height:100vh;display:grid;grid-template-columns:270px 1fr;background:#07151d;color:#e7f0f4}
        .sidebar{height:100vh;position:sticky;top:0;background:#06121a;color:#eaf5f1;padding:28px 22px;display:flex;flex-direction:column;border-right:1px solid rgba(142,190,201,.13)}
        .brand{display:flex;align-items:center;justify-content:flex-start;width:100%;text-decoration:none}.brand img{display:block;object-fit:contain;width:100%;max-width:205px;height:auto;max-height:82px;flex-shrink:0}
        .brand-accent{color:#8be1ce;font-weight:400}.brand small{display:none}
        .brand-mark{width:32px;height:32px;border:1px solid #4d988e;border-radius:10px;padding:6px;display:grid;grid-template-columns:1fr 1fr;gap:3px;transform:rotate(-8deg);flex-shrink:0}
        .brand-mark i{background:#8be1ce;border-radius:2px}.brand-mark i:nth-child(2),.brand-mark i:nth-child(3){opacity:.45}
        .new-chat{margin-top:46px;width:100%;border:1px solid rgba(180,230,216,.2);border-radius:7px;padding:13px;color:#a5e8d7;text-decoration:none;font-size:19px;display:flex;gap:11px;align-items:center;background:transparent;cursor:pointer;text-align:left}.new-chat:hover{background:rgba(180,230,216,.07);border-color:rgba(180,230,216,.4)}.new-chat span{font-size:11px;color:#d2e3de}
        .side-caption{font-size:8px;letter-spacing:1.6px;color:#68888a;margin:38px 0 13px}.side-info{border:1px solid rgba(180,230,216,.12);border-radius:8px;padding:15px;color:#9ab4b0}.side-icon{font-size:18px;color:#8be1ce}.side-info p{font-size:11px;line-height:1.7;margin:12px 0 0}
        .sidebar-bottom{margin-top:auto;font-size:9px;color:#789397;display:flex;align-items:center;gap:8px}.status-dot,.live-dot{width:6px;height:6px;border-radius:50%;background:#80d9c3;box-shadow:0 0 10px #80d9c3}
        .conversation{min-height:100vh;display:flex;flex-direction:column;min-width:0;background:radial-gradient(ellipse at 55% 20%,rgba(22,76,89,.25),transparent 48%),#0b1b25}.chat-header{height:72px;flex-shrink:0;border-bottom:1px solid rgba(162,203,210,.13);display:flex;align-items:center;justify-content:space-between;padding:0 5%;background:rgba(6,18,26,.86);backdrop-filter:blur(14px)}
        .header-title{font-size:9px;font-weight:800;letter-spacing:1.7px;color:#9bb9c0;display:flex;align-items:center;gap:9px}.header-divider{color:#b4c5be}.language-picker select{border:1px solid rgba(159,205,207,.22);border-radius:8px;background:#102b37;color:#d7e8e9;padding:10px 13px;font-size:11px;outline:none}.mobile-brand{display:none;align-items:center}.mobile-brand img{display:block;object-fit:contain;width:150px;height:auto;max-height:54px}
        .message-area{flex:1;width:100%;max-width:1050px;margin:0 auto;padding:42px 7% 28px;display:flex;flex-direction:column;justify-content:center;min-height:0;overflow-y:auto}
        .welcome{max-width:650px;margin:auto;width:100%;padding:15px 0 35px}.welcome-orb{width:54px;height:54px;border-radius:18px;background:linear-gradient(145deg,#b8f4df,#2b8c83 65%,#123b50);box-shadow:0 12px 30px rgba(39,139,125,.2);display:grid;place-items:center;transform:rotate(-9deg);margin-bottom:27px}.welcome-orb span{font-size:34px;color:#e8fff5;font-weight:200;transform:rotate(9deg)}
        .welcome-kicker{font-size:9px;letter-spacing:2.2px;color:#8adbc9;font-weight:800;margin-bottom:15px}.welcome h1{font-size:clamp(29px,3.7vw,43px);font-weight:500;letter-spacing:-1.5px;line-height:1.2;color:#edf6f5;margin:0;max-width:650px}.welcome>p{font-size:14px;line-height:1.9;color:#9ab2b9;max-width:590px;margin:18px 0 30px}
        .suggestions{display:grid;grid-template-columns:1fr 1fr;gap:9px}.suggestions button{border:1px solid rgba(147,190,194,.18);border-radius:11px;background:linear-gradient(145deg,rgba(20,48,59,.94),rgba(12,34,44,.96));padding:16px;text-align:left;color:#c6dadd;font-size:12px;line-height:1.6;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:10px;transition:border-color .2s,transform .2s,background .2s;box-shadow:0 9px 26px rgba(0,0,0,.12)}.suggestions button:hover{border-color:rgba(125,219,195,.55);background:#173b46;transform:translateY(-2px)}.suggestions button span{color:#469889;flex-shrink:0}
        .composer-wrap{width:100%;max-width:1000px;margin:0 auto;padding:10px 7% 26px}.composer{border:1px solid rgba(150,198,199,.23);background:linear-gradient(145deg,#102b37,#0d2530);border-radius:17px;padding:18px 19px 12px;box-shadow:0 18px 48px rgba(0,0,0,.22);transition:border-color .2s,box-shadow .2s}.composer:focus-within{border-color:rgba(119,220,192,.62);box-shadow:0 18px 48px rgba(0,0,0,.25),0 0 0 3px rgba(89,193,164,.08)}.composer textarea{width:100%;resize:none;border:0;outline:0;background:transparent;color:#e7f3f1;font:14px/1.8 Arial,sans-serif;min-height:68px}.composer textarea::placeholder{color:#77939b}.composer-bottom{display:flex;align-items:center;justify-content:space-between;color:#78969d;font-size:9px}.composer-bottom button{width:38px;height:38px;border:0;border-radius:10px;background:linear-gradient(135deg,#176d61,#0c4547);color:#fff;font-size:23px;cursor:pointer;box-shadow:0 5px 13px rgba(12,69,71,.18);transition:transform .2s}.composer-bottom button:not(:disabled):hover{transform:translateY(-2px)}.composer-bottom button:disabled{opacity:.3;cursor:not-allowed}.disclaimer{font-size:9px;line-height:1.6;text-align:center;color:#78949a;margin:12px 8px 0}.whatsapp-support{text-align:center;margin:7px 8px 0;font-size:10px}.whatsapp-support a{color:#8de0cc;text-decoration:none}.whatsapp-support a:hover{text-decoration:underline}.emergency-note{font-size:9px;line-height:1.6;text-align:center;color:#c28d83;margin:5px 8px 0}.emergency-note b{color:#a64e43}
        .thread{width:100%;max-width:720px;margin:0 auto;display:flex;flex-direction:column;gap:22px;padding:18px 0 28px}.send-error{align-self:flex-start;max-width:95%;border:1px solid rgba(255,160,140,.28);background:#321f25;color:#ffc3b5;border-radius:10px;padding:13px 16px;font-size:12px;line-height:1.7}.thread-greeting,.preview-response{display:flex;gap:12px;align-items:flex-start}.assistant-avatar{width:32px;height:32px;flex-shrink:0;border-radius:10px;background:linear-gradient(145deg,#b5f1dd,#378f85);color:#08313a;display:grid;place-items:center;box-shadow:0 5px 15px rgba(69,191,160,.18)}.thread-greeting b,.preview-response b{font-size:11px;color:#8de0cc}.thread-greeting p,.preview-response p{font-size:13px;line-height:1.85;color:#c1d2d3;margin:7px 0 0;white-space:pre-wrap}.user-message{align-self:flex-end;max-width:82%;background:linear-gradient(135deg,#145b57,#174a55);color:#e6fbf5;border:1px solid rgba(137,220,199,.22);border-radius:16px 16px 4px 16px;padding:14px 18px;font-size:13px;line-height:1.75;box-shadow:0 5px 18px rgba(0,0,0,.16)}.preview-response{background:linear-gradient(145deg,rgba(19,47,58,.98),rgba(13,35,46,.98));border:1px solid rgba(151,195,197,.16);border-radius:14px;padding:18px 20px;box-shadow:0 12px 30px rgba(0,0,0,.14)}
        .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
        @media(max-width:760px){.chat-app{grid-template-columns:1fr}.sidebar{display:none}.chat-header{height:62px;padding:0 5%}.mobile-brand{display:flex;align-items:center;gap:6px;font-size:16px;font-weight:750;color:#183b3c;letter-spacing:-.7px}.mobile-brand .brand-mark{width:26px;height:26px;padding:5px;border-radius:8px}.header-title{display:none}.message-area{padding:35px 6% 20px;justify-content:center}.composer-wrap{padding:10px 5% 20px}.suggestions{grid-template-columns:1fr}.welcome{padding-bottom:20px}.welcome h1{font-size:30px}.disclaimer{font-size:8px}}
        /* Medpact brand palette: keep the original logo asset untouched. */
        :global(html), :global(body) { background: #f5f8f6; }
        .chat-app { background: #f2f7f5; color: #183b5b; }
        .sidebar { background: #ffffff; color: #193e62; border-right-color: #d9e6e2; }
        .new-chat { border-color: #cfe2dc; color: #087f87; background: #fbfefd; }
        .new-chat:hover { background: #effbfa; border-color: #72c5ba; }
        .new-chat span { color: #31516d; }
        .side-caption { color: #168e98; }
        .side-info { border-color: #dce9e4; background: #f7faf8; color: #48657d; }
        .side-icon { color: #12a6a5; }
        .sidebar-bottom { color: #71879a; }
        .status-dot, .live-dot { background: #18aaa5; box-shadow: 0 0 9px rgba(24,170,165,.35); }
        .conversation { background: radial-gradient(ellipse at 58% 16%, rgba(43,158,150,.08), transparent 48%), linear-gradient(135deg, #f4f8f6, #eff5f7); }
        .chat-header { border-bottom-color: #dbe7e3; background: rgba(255,255,255,.94); }
        .header-title { color: #35647e; }
        .language-picker select { border-color: #d4e2dc; background: #fff; color: #244761; }
        .welcome-orb { background: linear-gradient(145deg, #0c5ba7, #12b7ad 72%, #78d6c8); box-shadow: 0 12px 28px rgba(20,100,146,.18); }
        .welcome-kicker { color: #078e95; }
        .welcome h1 { color: #163f67; }
        .welcome>p { color: #536d82; }
        .suggestions button { border-color: #d8e5df; background: #fff; color: #294962; box-shadow: 0 8px 24px rgba(22,57,82,.055); }
        .suggestions button:hover { border-color: #77c9c2; background: #f4fbfb; }
        .suggestions button span { color: #139b9b; }
        .composer { border-color: #d5e2dc; background: #fff; box-shadow: 0 16px 40px rgba(25,63,91,.075); }
        .composer:focus-within { border-color: #68beb2; box-shadow: 0 16px 40px rgba(25,63,91,.09), 0 0 0 3px rgba(33,171,151,.09); }
        .composer textarea { color: #193e5b; }
        .composer textarea::placeholder { color: #8799a8; }
        .composer-bottom { color: #74899a; }
        .composer-bottom button { background: linear-gradient(135deg, #126a96, #0b9389); box-shadow: 0 5px 13px rgba(12,94,126,.2); }
        .disclaimer { color: #718698; }
        .whatsapp-support a { color: #078b8b; }
        .emergency-note { color: #8a6260; }
        .emergency-note b { color: #a44743; }
        .thread-greeting b, .preview-response b { color: #087f88; }
        .thread-greeting p, .preview-response p { color: #425e75; }
        .assistant-avatar { background: linear-gradient(145deg, #d8edff, #9ee2d8); color: #125276; box-shadow: 0 5px 15px rgba(35,123,152,.12); }
        .user-message { background: linear-gradient(135deg, #0e6199, #0d8f8c); color: #f5fcff; border-color: rgba(24,140,151,.2); box-shadow: 0 5px 18px rgba(20,72,102,.12); }
        .preview-response { border-color: #dbe7e2; background: #fff; box-shadow: 0 10px 28px rgba(23,59,86,.06); }
      `}</style>
    </main>
  )
}
