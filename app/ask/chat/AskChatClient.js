"use client"

import Link from "next/link"
import { useCallback, useEffect, useRef, useState } from "react"
import { getSupabaseBrowserClient } from "../../../lib/supabase-browser"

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

function isSpecialtyNavigationQuestion(value) {
  const text = String(value || "").trim()
  return /^(?:which|what)\s+(?:medical\s+)?(?:specialist|specialty|doctor|physician|department)\b/i.test(text)
    || /\bwhich\s+(?:doctor|specialist|department)\s+(?:should|would)\s+i\s+(?:see|visit|consult)\b/i.test(text)
    || /\bwhat\s+(?:kind|type)\s+of\s+(?:doctor|specialist)\b/i.test(text)
}


