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

    || /\\bwhat\\s+(?:kind|type)\\s+of\\s+(?:doctor|specialist)\\b/i.test(text)
}

function createSessionId() {
  if (typeof window === "undefined") return ""
  let id = window.localStorage.getItem("medpact_ask_session")
  if (!id) {
    id = window.crypto.randomUUID()
    window.localStorage.setItem("medpact_ask_session", id)
  }
  return id
}

async function persistAskConversation(sessionId, session, messages, state = {}) {
  if (!sessionId || !Array.isArray(messages) || !messages.length) return
  const headers = { "Content-Type": "application/json" }
  if (session?.access_token) headers.Authorization = `Bearer ${session.access_token}`
  const response = await fetch("/api/ask/conversation", {
    method: "POST",
    headers,
    body: JSON.stringify({
      sessionId,
      messages: messages.map(item => ({
        role: item.role,
        content: item.text,
        messageKind: item.careChoices ? "care_choice" : item.appointmentOffer ? "appointment" : "chat",
        metadata: { careChoices: Boolean(item.careChoices), appointmentOffer: Boolean(item.appointmentOffer) }
      })),
      state
    })
  })
  if (!response.ok) {
    const data = await response.json().catch(() => ({}))
    throw new Error(data.error || "Unable to save conversation.")
  }
}

export default function AskChatPage() {
  const [language] = useState("English")
  const [question, setQuestion] = useState("")
  const [messages, setMessages] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [sendError, setSendError] = useState("")
  const [session, setSession] = useState(null)
  const [showLogin, setShowLogin] = useState(false)
  const [loginError, setLoginError] = useState("")
  const [showProfile, setShowProfile] = useState(false)
  const [showLocationPrompt, setShowLocationPrompt] = useState(false)
  const [providerResults, setProviderResults] = useState(null)
  const [providerLoading, setProviderLoading] = useState(false)
  const [needsLocation, setNeedsLocation] = useState(false)
  const [detectedLocation, setDetectedLocation] = useState(null)
  const [showHandoff, setShowHandoff] = useState(false)
  const [handoffOfferDismissed, setHandoffOfferDismissed] = useState(false)
  const [appointmentFlowActive, setAppointmentFlowActive] = useState(false)
  const [handoff, setHandoff] = useState({ name: "", phone: "", city: "", contactMethod: "phone", consent: false })
  const [handoffBusy, setHandoffBusy] = useState(false)
  const [handoffDone, setHandoffDone] = useState("")
  const [handoffError, setHandoffError] = useState("")
  const [sessionId, setSessionId] = useState("")
  const startedFromAnatomy = useRef(false)
  const sendMessageRef = useRef(null)
  const resumedPending = useRef(false)
  const locationPromptShown = useRef(false)
  const t = copy[language] || copy.English

  useEffect(() => {
    setSessionId(createSessionId())
    try {
      const savedLocation = JSON.parse(window.localStorage.getItem("medpact_ask_location") || "null")
      if (savedLocation && Number.isFinite(savedLocation.latitude) && Number.isFinite(savedLocation.longitude)) setDetectedLocation(savedLocation)
      const savedMessages = JSON.parse(window.sessionStorage.getItem("medpact_ask_messages") || "[]")
      if (Array.isArray(savedMessages)) setMessages(savedMessages)
    } catch {
      window.sessionStorage.removeItem("medpact_ask_messages")
    }
    const params = new URLSearchParams(window.location.search)
    const part = params.get("part")
    const specialty = params.get("specialty")
    if (!startedFromAnatomy.current && (part || specialty)) {
      startedFromAnatomy.current = true
      setQuestion(part ? `I have a question about my ${part.toLowerCase()}.` : `I would like to understand what a ${specialty} specialist treats and when someone may need to consult one.`)
      params.delete("part")
      params.delete("specialty")
      const remainingParams = params.toString()
      const cleanUrl = `${window.location.pathname}${remainingParams ? `?${remainingParams}` : ""}${window.location.hash}`
      window.history.replaceState(window.history.state, "", cleanUrl)
    }
    let active = true
    const supabase = getSupabaseBrowserClient()
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      setSession(data.session || null)
      const pending = window.sessionStorage.getItem("medpact_ask_pending_message")
      if (data.session && pending && !resumedPending.current) {
        resumedPending.current = true
        window.sessionStorage.removeItem("medpact_ask_pending_message")
        window.setTimeout(() => sendMessageRef.current?.(pending), 250)
      }
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession || null)
      if (nextSession) {
        const pending = window.sessionStorage.getItem("medpact_ask_pending_message")
        if (pending && !resumedPending.current) {
          resumedPending.current = true
          window.sessionStorage.removeItem("medpact_ask_pending_message")
          window.setTimeout(() => sendMessageRef.current?.(pending), 250)
        }
      }
    })
    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!sessionId) return
    let active = true
    const loadConversation = async () => {
      try {
        const headers = session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}
        const response = await fetch(`/api/ask/conversation?sessionId=${encodeURIComponent(sessionId)}`, {
          headers,
          cache: "no-store"
        })
        if (!response.ok) return
        const data = await response.json()
        if (!active || !Array.isArray(data.messages) || !data.messages.length) return
        setMessages(current => {
          if (current.length) return current
          const restored = data.messages.map(item => ({
            role: item.role,
            text: item.content,
            ...(item.metadata?.careChoices ? { careChoices: true } : {}),
            ...(item.metadata?.appointmentOffer ? { appointmentOffer: true } : {})
          }))
          window.sessionStorage.setItem("medpact_ask_messages", JSON.stringify(restored))
          return restored
        })
      } catch (error) {
        console.error("Medpact Ask conversation restore failed:", error.message)
      }
    }
    loadConversation()
    return () => { active = false }
  }, [sessionId, session?.access_token])

  useEffect(() => {
    if (!session?.user) {
      locationPromptShown.current = false
      setShowLocationPrompt(false)
      return
    }
    if (locationPromptShown.current || window.localStorage.getItem("medpact_ask_location")) return
    const createdAt = Date.parse(session.user.created_at || "")
    const isNewRegistration = Number.isFinite(createdAt) && Date.now() - createdAt <= 5 * 60 * 1000
    if (!isNewRegistration) return
    locationPromptShown.current = true
    setShowLocationPrompt(true)
  }, [session])

  useEffect(() => {
    if (!handoffDone) return
    const timeout = window.setTimeout(() => setHandoffDone(""), 30000)
    return () => window.clearTimeout(timeout)
  }, [handoffDone])

  const startNewConversation = useCallback(() => {
    setMessages([])
    window.sessionStorage.removeItem("medpact_ask_messages")
    window.sessionStorage.removeItem("medpact_ask_pending_message")
    setQuestion("")
    setProviderResults(null)
    setHandoffOfferDismissed(false)
    setAppointmentFlowActive(false)
    setNeedsLocation(false)
    setDetectedLocation(null)
    window.localStorage.removeItem("medpact_ask_location")
    setShowHandoff(false)
    setHandoffOfferDismissed(false)
    setHandoffDone("")
    window.localStorage.setItem("medpact_ask_session", window.crypto.randomUUID())
    setSessionId(window.localStorage.getItem("medpact_ask_session"))
  }, [])

  const searchProviders = useCallback(async (message, coords, currentMessage = message) => {
    setProviderLoading(true)
    setNeedsLocation(false)
    try {
      // Never leave the chat stuck on "Searching…" if the provider API or a
      // downstream database/geocoding request stalls.
      const response = await fetch("/api/ask/providers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: currentMessage, context: message, ...(coords || {}) }),
        signal: AbortSignal.timeout(20000),
        cache: "no-store"
      })
      const contentType = response.headers.get("content-type") || ""
      if (!contentType.includes("application/json")) {
        throw new Error("Provider search returned an unexpected response.")
      }
      const data = await response.json()
      if (!data || typeof data !== "object" || typeof data.searched !== "boolean") {
        throw new Error("Provider search returned an incomplete response.")
      }
      if (!response.ok) throw new Error(data.error || "Provider search is temporarily unavailable.")
      if (data.searched) {
        if (data.locationUnresolved) {
          setNeedsLocation(true)
          return "unresolved-location"
        }
        if (data.needsLocation) {
          setNeedsLocation(true)
          return "needs-location"
        }
        setProviderResults(data)
        setNeedsLocation(false)
        if (data.city) setHandoff(current => ({ ...current, city: data.city }))
        if (data.specialty) setHandoff(current => ({ ...current, specialty: data.specialty }))
        return true
      }
      return false
    } catch (error) {
      setSendError("We couldn't complete your provider search just now. Please try again. Your request has not been lost.")
      return "search-error"
    } finally {
      setProviderLoading(false)
    }
  }, [])

  const sendMessage = useCallback(async (value = question) => {
    const clean = value.trim()
    if (!clean || isLoading || !sessionId) return
    const previousMessages = messages
    // Enforce Google sign-in after two patient messages across every path,
    // including provider searches and human-assistance shortcuts that do not
    // call /api/ask/chat and therefore cannot reach the database message counter.
    const priorUserMessageCount = previousMessages.filter(item => item.role === "user").length
    if (priorUserMessageCount >= 2) {
      const authSession = session || (await getSupabaseBrowserClient().auth.getSession()).data.session
      if (!authSession?.access_token) {
        window.sessionStorage.setItem("medpact_ask_pending_message", clean)
        window.sessionStorage.setItem("medpact_ask_messages", JSON.stringify(previousMessages))
        setMessages(previousMessages)
        setLoginError("")
        setShowLogin(true)
        return
      }
      if (!session) setSession(authSession)
    }
    const nextUserMessages = [...previousMessages, { role: "user", text: clean }]
    setSendError("")
    setQuestion("")
    setMessages(nextUserMessages)
    window.sessionStorage.setItem("medpact_ask_messages", JSON.stringify(nextUserMessages))
    void persistAskConversation(sessionId, session, nextUserMessages).catch(error => console.error("Medpact Ask conversation persistence failed:", error.message))
    setIsLoading(true)

    try {
      const conversationText = previousMessages.slice(-8).map(item => item.text).join("\n")
      const explicitlyUsesCurrentLocation = Boolean(
        detectedLocation && /\b(?:current location|my location|near me|nearby|nearest(?: to me)?|closest(?: to me)?)\b/i.test(clean)
      )
      const locationForSearch = explicitlyUsesCurrentLocation ? detectedLocation : undefined
      const lastAssistantMessage = previousMessages[previousMessages.length - 1]
      const appointmentOfferPending = lastAssistantMessage?.appointmentOffer === true
      const onlineChoicePending = lastAssistantMessage?.role === "assistant" &&
        /online consultation|book an online appointment/i.test(lastAssistantMessage.text || "") &&
        /nearby doctor|find nearby/i.test(lastAssistantMessage.text || "")
      const selectsOnlineConsultation = onlineChoicePending && /\\b(?:yes|online|consult(?:ation)?|book|appointment)\\b/i.test(clean)
      const selectsNearbyDoctor = onlineChoicePending && /\\b(?:nearby|local|find|search|doctor|hospital)\\b/i.test(clean) && !selectsOnlineConsultation
      const appointmentSelection = appointmentFlowActive && /\\b(?:standard|priority|option\\s*[12]|[12])\\b/i.test(clean)
      const appointmentDeclined = (appointmentOfferPending || appointmentFlowActive) && /\\b(?:no|not interested|do not|don't)\\b/i.test(clean)
      const requestsHumanAssistance = /\\b(?:human|agent|coordinator|customer care|customer support|support team|speak to (?:a )?(?:person|human|representative|someone)|talk to (?:a )?(?:person|human|representative|someone)|connect me (?:to|with) (?:a )?(?:person|human|medpact|representative|team|customer care|agent|coordinator)|chat with (?:a )?(?:human|person|agent)|medpact (?:team|support|representative)|call me|request a callback)\\b/i.test(clean)
      // Handle human assistance before clearing search or appointment state.
      if (requestsHumanAssistance) {
        const nextMessages = [...nextUserMessages, {
          role: "assistant",
          text: "Certainly. Please complete the short form below so the Medpact coordination team can contact you about your healthcare requirement."
        }]
        setMessages(nextMessages)
        window.sessionStorage.setItem("medpact_ask_messages", JSON.stringify(nextMessages))
        void persistAskConversation(sessionId, session, nextMessages).catch(error => console.error("Medpact Ask conversation persistence failed:", error.message))
        setAppointmentFlowActive(false)
        setHandoffOfferDismissed(true)
        setShowHandoff(true)
        return
      }
      const preserveProviderResults = appointmentOfferPending || appointmentFlowActive || onlineChoicePending
      if ((appointmentOfferPending && !appointmentDeclined) || selectsOnlineConsultation) setAppointmentFlowActive(true)
      if (!preserveProviderResults) {
        setProviderResults(null)
        setNeedsLocation(false)
        setShowHandoff(false)
        setHandoffDone("")
      }
      const skipProviderSearch = preserveProviderResults && !selectsNearbyDoctor
      const assistantPromisedProviderSearch = lastAssistantMessage?.role === "assistant" &&
        /(?:i(?:'|’)ll search|i will search|searching for|let me search|i can help you find|please hold on while i search)/i.test(lastAssistantMessage.text || "")
      const confirmsPendingProviderSearch = assistantPromisedProviderSearch &&
        /^(?:yes|yeah|yep|sure|okay|ok|please|go ahead|search|yeah search|yes search|find them|proceed)(?:\s+please)?[.! ]*$/i.test(clean)
      const providerSearchContext = [
        ...previousMessages.filter(item => item.role === "user").map(item => item.text),
        ...(lastAssistantMessage?.role === "assistant" && /which city|what city|which area|what area|would you like me to search|i(?:'|’)ll search|i will search|searching for|let me search|please hold on while i search/i.test(lastAssistantMessage.text || "") ? [lastAssistantMessage.text] : [])
      ].join("\n")
      const providerSearch = skipProviderSearch ? false : await searchProviders(providerSearchContext, locationForSearch, clean)
      // If the assistant has already promised a directory search, never fall
      // through to free-form AI chat. That fallback can fabricate provider names.
      if (confirmsPendingProviderSearch && !providerSearch) {
        const safeReply = "I’m checking Medpact’s registered provider directory. I can only show doctors and hospitals verified in that directory. If no suitable match is available, I’ll help you coordinate with Medpact Support."
        const nextMessages = [...nextUserMessages, { role: "assistant", text: safeReply }]
        setMessages(nextMessages)
        window.sessionStorage.setItem("medpact_ask_messages", JSON.stringify(nextMessages))
        void persistAskConversation(sessionId, session, nextMessages).catch(error => console.error("Medpact Ask conversation persistence failed:", error.message))
        setShowHandoff(true)
        return
      }
      if (providerSearch === "needs-location" || providerSearch === "unresolved-location") {
        const locationReply = providerSearch === "unresolved-location"
          ? "I couldn't match that place to a city in Medpact's directory. Please tell me the nearest major city and I'll search for relevant providers."
          : "Which city or area would you like me to search in?"
        const nextMessages = [...nextUserMessages, { role: "assistant", text: locationReply }]
        setMessages(nextMessages)
        window.sessionStorage.setItem("medpact_ask_messages", JSON.stringify(nextMessages))
        void persistAskConversation(sessionId, session, nextMessages).catch(error => console.error("Medpact Ask conversation persistence failed:", error.message))
        setShowHandoff(false)
        return
      }
      if (providerSearch === "search-error") {
        const nextMessages = [...nextUserMessages, { role: "assistant", text: "I’m sorry — the nearby provider search did not complete. Please try again in a moment, or tell me your city once more so I can retry. I won’t leave you without an update." }]
        setMessages(nextMessages)
        window.sessionStorage.setItem("medpact_ask_messages", JSON.stringify(nextMessages))
        void persistAskConversation(sessionId, session, nextMessages).catch(error => console.error("Medpact Ask conversation persistence failed:", error.message))
        setShowHandoff(false)
        return
      }
      if (providerSearch) {
        setShowHandoff(false)
        return
      }
      if (appointmentDeclined && providerResults?.searched) {
        const nextMessages = [...nextUserMessages, {
          role: "assistant",
          text: "Understood. Your nearby search results are still available above. Let me know if you'd like details about any provider."
        }]
        setMessages(nextMessages)
        window.sessionStorage.setItem("medpact_ask_messages", JSON.stringify(nextMessages))
        void persistAskConversation(sessionId, session, nextMessages).catch(error => console.error("Medpact Ask conversation persistence failed:", error.message))
        setAppointmentFlowActive(false)
        setShowHandoff(false)
        return
      }

      const currentSession = session || (await getSupabaseBrowserClient().auth.getSession()).data.session
      const response = await fetch("/api/ask/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(currentSession?.access_token ? { Authorization: `Bearer ${currentSession.access_token}` } : {})
        },
        body: JSON.stringify({
          message: clean,
          sessionId,
          language,
          locationDetected: explicitlyUsesCurrentLocation,
          history: previousMessages.slice(-8).map(item => ({ role: item.role, content: item.text }))
        })
      })
      const data = await response.json()
      if (response.status === 401 && data.code === "AUTH_REQUIRED") {
        window.sessionStorage.setItem("medpact_ask_pending_message", clean)
        window.sessionStorage.setItem("medpact_ask_messages", JSON.stringify(previousMessages))
        setMessages(previousMessages)
        setLoginError("")
        setShowLogin(true)
        return
      }
      if (!response.ok) throw new Error(data.error || "Unable to send your message.")
      const careChoices = isSpecialtyNavigationQuestion(clean) && /\b(?:neurolog|cardiolog|orthop|gastroenterolog|dermatolog|ophthalmolog|ophthalm|urolog|nephrolog|pulmonolog|psychiatr|gynecolog|gynaecolog|pediatric|paediatric|ent|dentist|general physician|general medicine)\b/i.test(data.reply || "")
      setMessages(nextMessages)
      window.sessionStorage.setItem("medpact_ask_messages", JSON.stringify(nextMessages))
        void persistAskConversation(sessionId, session, nextMessages).catch(error => console.error("Medpact Ask conversation persistence failed:", error.message))
      if (appointmentSelection || appointmentDeclined) setAppointmentFlowActive(false)
      setShowHandoff(false)
    } catch (error) {
      setSendError(error.message || "Something went wrong. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }, [question, isLoading, sessionId, session, language, messages, searchProviders, detectedLocation, appointmentFlowActive, providerResults])

  useEffect(() => { sendMessageRef.current = sendMessage }, [sendMessage])

  async function signInWithGoogle() {
    setLoginError("")
    try {
      const supabase = getSupabaseBrowserClient()
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: "https://ask.medpact.in/chat", queryParams: { prompt: "select_account" } }
      })
      if (error) throw error
    } catch (error) {
      const message = String(error?.message || "")
      if (/unsupported provider|provider is not enabled/i.test(message)) {
        setLoginError("Google sign-in is not enabled in Medpact Ask yet. Please contact the Medpact administrator.")
      } else {
        setLoginError("Google sign-in could not be started. Please try again.")
      }
    }
  }

  async function logOut() {
    setSendError("")
    try {
      const { error } = await getSupabaseBrowserClient().auth.signOut()
      if (error) throw error
      setShowProfile(false)
      startNewConversation()
      setSession(null)
    } catch {
      setSendError("Could not log out right now. Please try again.")
    }
  }

  async function searchNearMe() {
    setSendError("")
    if (!navigator.geolocation) {
      setSendError("Location services are not available in this browser. Please enter your city.")
      return
    }
    setProviderLoading(true)
    navigator.geolocation.getCurrentPosition(
      position => {
        const coords = { latitude: position.coords.latitude, longitude: position.coords.longitude }
        setDetectedLocation(coords)
        window.localStorage.setItem("medpact_ask_location", JSON.stringify(coords))
        setProviderResults(null)
        setNeedsLocation(false)
        setProviderLoading(false)
      },
      () => {
        setProviderLoading(false)
        setSendError("Location permission was not granted. Please tell me your city instead.")
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    )
  }

  async function submitHandoff(event) {
    event.preventDefault()
    setHandoffError("")
    setHandoffBusy(true)
    try {
      const currentSession = session || (await getSupabaseBrowserClient().auth.getSession()).data.session
      if (!currentSession?.access_token) {
        setShowLogin(true)
        throw new Error("Please sign in with Google before requesting a callback.")
      }
      const lastUser = [...messages].reverse().find(item => item.role === "user")
      const response = await fetch("/api/ask/handoff", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${currentSession.access_token}` },
        body: JSON.stringify({
          sessionId, name: handoff.name, phone: handoff.phone, contactMethod: handoff.contactMethod,
          city: handoff.city, specialty: handoff.specialty || "", providerType: "doctor_or_hospital",
          summary: lastUser?.text || "", consent: handoff.consent
        })
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || "Unable to submit your request.")
      setHandoffDone(data.reference)
      setShowHandoff(false)
    } catch (error) {
      setHandoffError(error.message || "Unable to submit your request.")
    } finally {
      setHandoffBusy(false)
    }
  }

  return (
    <main className="chat-app">
      <aside className="sidebar">
        <button type="button" className="new-chat" onClick={startNewConversation}>＋ <span>New conversation</span></button>
        <div className="side-caption">YOUR HEALTHCARE JOURNEY</div>
        <div className="side-info"><span className="side-icon">✧</span><p>Start with a question. Explore the right direction for your care.</p></div>
        <div className="sidebar-bottom"><span className="status-dot" /> {session ? "Signed in securely" : "Healthcare assistance by Medpact"}</div>
      </aside>

      <section className="conversation">
        <header className="chat-header">
          <Link href="/" className="header-brand" aria-label="Medpact home">
            <img src="/medpact-recruitment-logo.png" alt="Medpact Healthcare Private Limited" width="170" height="65" />
          </Link>
          <div className="header-title"><span className="live-dot" /> YOUR HEALTHCARE ASSISTANT</div>
          {session?.user && <div className="account-actions">
            <div className="profile-wrap">
              <button type="button" className="profile-button" aria-expanded={showProfile} onClick={() => setShowProfile(value => !value)}>Profile</button>
              {showProfile && <div className="profile-card" role="status">
                <strong>{session.user.user_metadata?.full_name || session.user.user_metadata?.name || session.user.email?.split("@")[0] || "Medpact Ask user"}</strong>
                <span>{session.user.email || "Signed in with Google"}</span>
              </div>}
            </div>
            <button type="button" className="logout-button" onClick={logOut}>Log out</button>
          </div>}
        </header>

        <div className="message-area">
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="welcome-orb"><span>+</span></div>
              <div className="welcome-kicker">A CLEARER WAY TO FIND CARE</div>
              <h1>{t.greeting}</h1>
              <p>{t.intro}</p>
              <div className="suggestions">{t.suggestions.map(item => <button key={item} onClick={() => sendMessage(item)}>{item}<span>↗</span></button>)}</div>
            </div>
          ) : (
            <div className="thread">
              <div className="thread-greeting"><span className="assistant-avatar">✧</span><div><b>Medpact Ask</b><p>{t.greeting}</p></div></div>
              {messages.filter(message => !message.appointmentOffer).map((message, index) => message.role === "user"
                ? <div className="user-message" key={index}><span>{message.text}</span></div>
                : <div className="preview-response" key={index}><span className="assistant-avatar">✧</span><div><b>Medpact Ask</b><p>{message.text}</p></div></div>)}
              {messages[messages.length - 1]?.role === "assistant" && messages[messages.length - 1]?.careChoices === true && (
                <div className="care-choice-actions" aria-label="Choose how to continue">
                  <button type="button" onClick={() => sendMessage("I want to book an online appointment.")}>Book Online Appointment</button>
                  <button type="button" onClick={() => sendMessage("Connect me with a Medpact human support agent.")}>Connect with a Human Agent</button>
                  <button type="button" onClick={() => sendMessage("Find nearby doctors and hospitals.")}>Find Nearby Doctors</button>
                </div>
              )}
              {isLoading && <div className="preview-response"><span className="assistant-avatar">✧</span><div><b>Medpact Ask</b><p>Thinking through your healthcare question…</p></div></div>}
              {sendError && <div className="send-error" role="alert">{sendError}</div>}
              {providerResults?.searched && (
                <div className="provider-panel">
                  <div className="provider-heading">Nearby Hospitals and Doctors</div>
                  {providerResults.expandedSearch && <div className="no-provider"><b>We widened the search around {providerResults.city}.</b><p>The closest matching providers in Medpact's directory are shown first.</p></div>}
                  {providerResults.doctors?.length > 0 && <><h3>Doctors</h3>{providerResults.doctors.map(item => <div className="provider-card" key={`d-${item.id}`}><div><b>{item.name}</b><p>{item.specialty}</p><small>{item.city}{item.state ? `, ${item.state}` : ""}{item.locationPrecision === "exact" && Number.isFinite(item.distanceKm) ? ` · ${item.distanceKm} km away` : " · City-level location"}</small></div><small>Medpact Score: {item.medpactScore}/100</small></div>)}</>}
                  {providerResults.specialty && !providerResults.doctors?.length && <div className="no-provider"><b>No {providerResults.specialty} doctors found within {providerResults.radiusKm} km of {providerResults.city}.</b><p>Medpact can help you find the next available relevant specialist.</p></div>}
                  {providerResults.hospitals?.length > 0 && <><h3>Hospitals</h3>{providerResults.hospitals.map(item => <div className="provider-card" key={`h-${item.id}`}><div><b>{item.name}</b><p>{item.hospitalType}</p><small>{item.city}{item.state ? `, ${item.state}` : ""}{Number.isFinite(item.distanceKm) ? ` · ${item.distanceKm} km away` : ""}</small></div><small>Medpact Score: {item.medpactScore}/100</small></div>)}</>}
                  {providerResults.noResults && <div className="no-provider"><b>We’d be happy to help you find the right medical support.</b><p>There isn’t a suitable nearby match for this search right now. You can arrange an online consultation through Medpact, or ask our coordination team to personally help you find a suitable doctor or hospital.</p><div className="handoff-actions"><button type="button" onClick={() => sendMessage("I would like an online consultation.")}>Explore online consultation</button><button type="button" className="cancel" onClick={() => setShowHandoff(true)}>Connect with Medpact Support</button></div></div>}
                  {!providerResults.noResults && !needsLocation && !handoffOfferDismissed && !showHandoff && <div className="no-provider"><b>Would you like help from a Medpact human coordinator?</b><p>Our team can assist you with the next steps and help you connect with a doctor or hospital.</p><div className="handoff-actions"><button type="button" onClick={() => { setHandoffOfferDismissed(true); setShowHandoff(true) }}>Yes, connect me with a coordinator</button><button type="button" className="cancel" onClick={() => {
                    setHandoffOfferDismissed(true)
                    setMessages(current => {
                      const next = [...current, { role: "assistant", text: "Would you like to book an online appointment through Medpact?", appointmentOffer: true }]
                      window.sessionStorage.setItem("medpact_ask_messages", JSON.stringify(next))
                      return next
                    })
                  }}>No, thank you</button></div></div>}
                  {!providerResults.noResults && handoffOfferDismissed && !showHandoff && messages[messages.length - 1]?.appointmentOffer && <div className="no-provider"><b>Would you like to book an online appointment through Medpact?</b><p>Choose an option to continue.</p><div className="handoff-actions"><button type="button" onClick={() => sendMessage("Yes, I want to book an online appointment.")}>Yes, book online</button><button type="button" className="cancel" onClick={() => sendMessage("No, I do not need an online appointment.")}>No, thank you</button></div></div>}
                </div>
              )}
              {handoffDone && <div className="handoff-success"><b>Your request has been shared with Medpact.</b><p>Our coordination team will follow up. Reference: {handoffDone.slice(0, 8)}</p></div>}
              {showHandoff && (
                <form className="handoff-form" onSubmit={submitHandoff}>
                  <b>Request assistance from Medpact</b>
                  <p>Share your contact details and our coordination team can follow up.</p>
                  <div className="handoff-grid">
                    <input value={handoff.name} onChange={event => setHandoff({ ...handoff, name: event.target.value })} placeholder="Your name (optional)" />
                    <input required value={handoff.phone} onChange={event => setHandoff({ ...handoff, phone: event.target.value })} placeholder="Phone number" inputMode="tel" />
                    <input required value={handoff.city} onChange={event => setHandoff({ ...handoff, city: event.target.value })} placeholder="Preferred city" />
                    <select value={handoff.contactMethod} onChange={event => setHandoff({ ...handoff, contactMethod: event.target.value })}><option value="phone">Phone call</option><option value="whatsapp">WhatsApp</option></select>
                  </div>
                  <label className="consent"><input type="checkbox" checked={handoff.consent} onChange={event => setHandoff({ ...handoff, consent: event.target.checked })} required /> I agree that Medpact may contact me about this request.</label>
                  {handoffError && <p className="handoff-error">{handoffError}</p>}
                  <div className="handoff-actions"><button type="button" className="cancel" onClick={() => setShowHandoff(false)}>Cancel</button><button type="submit" disabled={handoffBusy || !handoff.consent}>{handoffBusy ? "Submitting…" : "Request callback"}</button></div>
                </form>
              )}
            </div>
          )}
        </div>

        <div className="composer-wrap">
          <form className="composer" onSubmit={event => { event.preventDefault(); sendMessage() }}>
            <textarea value={question} onChange={event => setQuestion(event.target.value)} onKeyDown={event => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); sendMessage() } }} placeholder={t.placeholder} rows={2} aria-label={t.placeholder} />
            <div className="composer-bottom"><span>↵ Enter to send · Shift + Enter for a new line</span><button type="submit" disabled={!question.trim() || isLoading} aria-label="Send message">{isLoading ? "…" : "↑"}</button></div>
          </form>
          <p className="disclaimer">{t.note}</p><p className="emergency-note">Medical emergency? Call <b>112</b> in India or visit the nearest emergency department. Do not wait for an online response.</p>
        </div>
      </section>

      {showLogin && <div className="modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setShowLogin(false) }}>
        <div className="login-modal" role="dialog" aria-modal="true" aria-labelledby="login-title">
          <button type="button" className="modal-close" onClick={() => setShowLogin(false)} aria-label="Close">×</button>
          <div className="login-mark">✧</div>
          <div className="welcome-kicker">CONTINUE YOUR HEALTHCARE JOURNEY</div>
          <h2 id="login-title">A quick sign-in to continue</h2>
          <p>Sign in securely with Google to continue your conversation with Medpact Ask.</p>
          <button type="button" className="google-button" onClick={signInWithGoogle}><span className="google-g">G</span> Continue with Google</button>
          {loginError && <p className="login-error" role="alert">{loginError}</p>}
          <small>We only use your sign-in to keep your conversation secure.</small>
        </div>
      </div>}

      {showLocationPrompt && <div className="modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setShowLocationPrompt(false) }}>
        <div className="login-modal location-modal" role="dialog" aria-modal="true" aria-labelledby="location-title">
          <button type="button" className="modal-close" onClick={() => setShowLocationPrompt(false)} aria-label="Close">×</button>
          <div className="login-mark">⌖</div>
          <div className="welcome-kicker">PERSONALIZE YOUR CARE SEARCH</div>
          <h2 id="location-title">Use your current location?</h2>
          <p>Medpact Ask can save your current location as an option for a future search. It will still ask which city you want, so you can choose another place. Your browser will ask you to confirm access.</p>
          <button type="button" className="google-button location-allow" onClick={() => { setShowLocationPrompt(false); searchNearMe() }}>Allow location access</button>
          <button type="button" className="location-skip" onClick={() => setShowLocationPrompt(false)}>Not now</button>
        </div>
      </div>}

      <style jsx>{`
        :global(*){box-sizing:border-box}:global(html),:global(body){margin:0;min-height:100%;background:#f7f9f8}:global(body){font-family:Arial,Helvetica,sans-serif}
        .chat-app{min-height:100vh;display:grid;grid-template-columns:270px 1fr;background:#07151d;color:#e7f0f4}
        .sidebar{height:100vh;position:sticky;top:0;background:#06121a;color:#eaf5f1;padding:28px 22px;display:flex;flex-direction:column;border-right:1px solid rgba(142,190,201,.13)}
        
        .new-chat{margin-top:0;width:100%;border:1px solid rgba(180,230,216,.2);border-radius:7px;padding:13px;color:#a5e8d7;text-decoration:none;font-size:19px;display:flex;gap:11px;align-items:center;background:transparent;cursor:pointer;text-align:left}.new-chat:hover{background:rgba(180,230,216,.07);border-color:rgba(180,230,216,.4)}.new-chat span{font-size:11px;color:#d2e3de}
        .side-caption{font-size:8px;letter-spacing:1.6px;color:#68888a;margin:38px 0 13px}.side-info{border:1px solid rgba(180,230,216,.12);border-radius:8px;padding:15px;color:#9ab4b0}.side-icon{font-size:18px;color:#8be1ce}.side-info p{font-size:11px;line-height:1.7;margin:12px 0 0}
        .sidebar-bottom{margin-top:auto;font-size:9px;color:#789397;display:flex;align-items:center;gap:8px}.status-dot,.live-dot{width:6px;height:6px;border-radius:50%;background:#80d9c3;box-shadow:0 0 10px #80d9c3}
        .conversation{min-height:100vh;display:flex;flex-direction:column;min-width:0;background:radial-gradient(ellipse at 55% 20%,rgba(22,76,89,.25),transparent 48%),#0b1b25}.chat-header{position:relative;height:80px;flex-shrink:0;border-bottom:1px solid #dce8eb;display:flex;align-items:center;justify-content:space-between;gap:20px;padding:0 5%;background:#f5fafb}.header-brand{display:flex;align-items:center;flex-shrink:0;background:#fff;border-radius:7px;padding:3px 8px}.header-brand img{display:block;width:170px;height:65px;object-fit:contain}.account-actions{display:flex;align-items:center;gap:9px;flex-shrink:0}.profile-wrap{position:relative}.profile-button,.logout-button{border:1px solid #c9dce2;border-radius:8px;background:#fff;color:#18495d;padding:10px 13px;font-size:11px;font-weight:700;cursor:pointer}.logout-button{background:#0c786f;border-color:#0c786f;color:#fff}.profile-button:hover{background:#eaf4f5}.logout-button:hover{background:#09645d}.profile-card{position:absolute;right:0;top:calc(100% + 10px);z-index:30;min-width:230px;display:flex;flex-direction:column;gap:5px;padding:14px 16px;border:1px solid #d6e4e7;border-radius:10px;background:#fff;color:#173f55;box-shadow:0 12px 30px rgba(15,54,67,.16)}.profile-card strong{font-size:12px}.profile-card span{font-size:10px;color:#62808c;overflow-wrap:anywhere}
        .header-title{margin-left:auto;font-size:9px;font-weight:800;letter-spacing:1.7px;color:#426a77;display:flex;align-items:center;gap:9px}
        .message-area{flex:1;width:100%;max-width:1050px;margin:0 auto;padding:42px 7% 28px;display:flex;flex-direction:column;justify-content:center;min-height:0;overflow-y:auto}
        .welcome{max-width:650px;margin:auto;width:100%;padding:15px 0 35px}.welcome-orb{width:54px;height:54px;border-radius:18px;background:linear-gradient(145deg,#b8f4df,#2b8c83 65%,#123b50);box-shadow:0 12px 30px rgba(39,139,125,.2);display:grid;place-items:center;transform:rotate(-9deg);margin-bottom:27px}.welcome-orb span{font-size:34px;color:#e8fff5;font-weight:200;transform:rotate(9deg)}
        .welcome-kicker{font-size:9px;letter-spacing:2.2px;color:#8adbc9;font-weight:800;margin-bottom:15px}.welcome h1{font-size:clamp(29px,3.7vw,43px);font-weight:500;letter-spacing:-1.5px;line-height:1.2;color:#edf6f5;margin:0;max-width:650px}.welcome>p{font-size:14px;line-height:1.9;color:#9ab2b9;max-width:590px;margin:18px 0 30px}
        .suggestions{display:grid;grid-template-columns:1fr 1fr;gap:9px}.suggestions button{border:1px solid rgba(147,190,194,.18);border-radius:11px;background:linear-gradient(145deg,rgba(20,48,59,.94),rgba(12,34,44,.96));padding:16px;text-align:left;color:#c6dadd;font-size:12px;line-height:1.6;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:10px;transition:border-color .2s,transform .2s,background .2s;box-shadow:0 9px 26px rgba(0,0,0,.12)}.suggestions button:hover{border-color:rgba(125,219,195,.55);background:#173b46;transform:translateY(-2px)}.suggestions button span{color:#469889;flex-shrink:0}
        .composer-wrap{width:100%;max-width:1000px;margin:0 auto;padding:10px 7% 26px}.composer{border:1px solid rgba(150,198,199,.23);background:linear-gradient(145deg,#102b37,#0d2530);border-radius:17px;padding:18px 19px 12px;box-shadow:0 18px 48px rgba(0,0,0,.22);transition:border-color .2s,box-shadow .2s}.composer:focus-within{border-color:rgba(119,220,192,.62);box-shadow:0 18px 48px rgba(0,0,0,.25),0 0 0 3px rgba(89,193,164,.08)}.composer textarea{width:100%;resize:none;border:0;outline:0;background:transparent;color:#e7f3f1;font:14px/1.8 Arial,sans-serif;min-height:68px}.composer textarea::placeholder{color:#77939b}.composer-bottom{display:flex;align-items:center;justify-content:space-between;color:#78969d;font-size:9px}.composer-bottom button{width:38px;height:38px;border:0;border-radius:10px;background:linear-gradient(135deg,#176d61,#0c4547);color:#fff;font-size:23px;cursor:pointer;box-shadow:0 5px 13px rgba(12,69,71,.18);transition:transform .2s}.composer-bottom button:not(:disabled):hover{transform:translateY(-2px)}.composer-bottom button:disabled{opacity:.3;cursor:not-allowed}.disclaimer{font-size:9px;line-height:1.6;text-align:center;color:#78949a;margin:12px 8px 0}.emergency-note{font-size:9px;line-height:1.6;text-align:center;color:#c28d83;margin:5px 8px 0}.emergency-note b{color:#a64e43}
        .thread{width:100%;max-width:760px;margin:0 auto;display:flex;flex-direction:column;gap:22px;padding:18px 0 28px}.thread-greeting,.preview-response{display:flex;gap:12px;align-items:flex-start}.assistant-avatar{width:32px;height:32px;flex-shrink:0;border-radius:10px;background:linear-gradient(145deg,#b5f1dd,#378f85);color:#08313a;display:grid;place-items:center;box-shadow:0 5px 15px rgba(69,191,160,.18)}.thread-greeting b,.preview-response b{font-size:11px;color:#8de0cc}.thread-greeting p,.preview-response p{font-size:13px;line-height:1.85;color:#c1d2d3;margin:7px 0 0;white-space:pre-wrap}.user-message{align-self:flex-end;max-width:82%;background:linear-gradient(135deg,#145b57,#174a55);color:#e6fbf5;border:1px solid rgba(137,220,199,.22);border-radius:16px 16px 4px 16px;padding:14px 18px;font-size:13px;line-height:1.75;box-shadow:0 5px 18px rgba(0,0,0,.16)}.preview-response{background:linear-gradient(145deg,rgba(19,47,58,.98),rgba(13,35,46,.98));border:1px solid rgba(151,195,197,.16);border-radius:14px;padding:18px 20px;box-shadow:0 12px 30px rgba(0,0,0,.14)}
        .care-choice-actions{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin:0 0 4px 44px}.care-choice-actions button{border:1px solid rgba(129,205,189,.3);border-radius:9px;background:#123a43;color:#dff8ef;padding:12px 10px;font-size:11px;font-weight:700;cursor:pointer}.care-choice-actions button:hover{background:#18564f;border-color:#78d8bd}\n        .provider-panel,.handoff-form,.handoff-success{border:1px solid rgba(129,205,189,.22);background:linear-gradient(145deg,#102d38,#0e2632);border-radius:14px;padding:17px 19px;color:#d6e9e7}.provider-heading{display:flex;justify-content:space-between;gap:10px;align-items:center;font-size:12px;font-weight:700;color:#a5e8d7}.provider-heading span{font-size:9px;color:#82a6a8;font-weight:500}.distance-note{font-size:10px!important;color:#819da3!important;margin:7px 0 2px!important}.provider-panel h3{font-size:10px;letter-spacing:1px;text-transform:uppercase;color:#8ddbc9;margin:19px 0 8px}.provider-card{display:flex;justify-content:space-between;gap:12px;align-items:center;padding:12px 0;border-top:1px solid rgba(150,198,199,.13)}.provider-card b{font-size:12px;color:#f0f7f5}.provider-card p{font-size:11px;color:#a9c4c4;margin:5px 0}.provider-card small{font-size:10px;color:#819da3}.provider-card strong{font-size:11px;color:#a5e8d7;white-space:nowrap}.no-provider{margin-top:14px;padding:14px;border-radius:10px;background:rgba(8,19,26,.45)}.no-provider b{font-size:12px;color:#eaf5f1}.no-provider p,.handoff-form>p,.handoff-success p{font-size:11px;line-height:1.7;color:#9db8ba;margin:7px 0 12px}.no-provider button,.handoff-actions button[type=submit]{border:0;border-radius:8px;background:#16796c;color:#fff;padding:11px 14px;font-size:11px;font-weight:700;cursor:pointer}.handoff-form{display:flex;flex-direction:column;gap:12px}.handoff-form>b{font-size:14px;color:#eaf5f1}.handoff-grid{display:grid;grid-template-columns:1fr 1fr;gap:9px}.handoff-grid input,.handoff-grid select{min-width:0;border:1px solid rgba(150,198,199,.25);border-radius:8px;background:#0a202b;color:#e6f2ef;padding:12px;font-size:12px}.handoff-grid input::placeholder{color:#759198}.consent{display:flex;gap:9px;align-items:flex-start;color:#9db8ba;font-size:10px;line-height:1.5}.consent input{accent-color:#5bc2a5;margin-top:1px}.handoff-actions{display:flex;justify-content:flex-end;gap:8px}.handoff-actions .cancel{border:1px solid rgba(150,198,199,.2);background:transparent;color:#a8c1c2;padding:10px 14px;border-radius:8px;font-size:11px;cursor:pointer}.handoff-actions button:disabled{opacity:.45;cursor:not-allowed}.handoff-success{border-color:rgba(101,211,172,.35)}.handoff-success b{font-size:12px;color:#9ee8c8}.handoff-success p{margin-bottom:0}.send-error,.handoff-error{border:1px solid rgba(255,160,140,.28);background:#321f25;color:#ffc3b5;border-radius:10px;padding:13px 16px;font-size:12px;line-height:1.7}
        .modal-backdrop{position:fixed;inset:0;z-index:20;background:rgba(1,9,14,.76);backdrop-filter:blur(8px);display:grid;place-items:center;padding:22px}.login-modal{position:relative;width:min(100%,430px);background:linear-gradient(150deg,#12313c,#0b202b);border:1px solid rgba(155,218,204,.25);border-radius:20px;padding:34px 30px 28px;text-align:center;box-shadow:0 30px 100px rgba(0,0,0,.5)}.location-modal .location-allow{background:#0c786f;color:#fff}.location-skip{margin-top:12px;border:0;background:transparent;color:#b7d0d2;font-size:11px;font-weight:600;padding:8px 14px;cursor:pointer}.location-skip:hover{text-decoration:underline}.modal-close{position:absolute;right:14px;top:10px;border:0;background:transparent;color:#8eaaad;font-size:26px;cursor:pointer}.login-mark{width:52px;height:52px;margin:0 auto 20px;border-radius:16px;background:linear-gradient(145deg,#b8f4df,#2b8c83 65%,#123b50);display:grid;place-items:center;font-size:26px;color:#08313a}.login-modal h2{font-size:24px;line-height:1.2;letter-spacing:-.6px;color:#f0f8f5;margin:0 0 12px}.login-modal>p{font-size:12px;line-height:1.8;color:#a8c1c2;margin:0 0 22px}.google-button{width:100%;display:flex;justify-content:center;align-items:center;gap:12px;background:#fff;color:#263238;border:0;border-radius:9px;padding:13px;font-size:13px;font-weight:700;cursor:pointer}.google-g{font-size:17px;font-weight:800;color:#4285f4}.login-modal small{display:block;color:#78979c;font-size:9px;line-height:1.6;margin-top:16px}.login-error{color:#ffc3b5!important;margin-top:12px!important}
        .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
        @media(max-width:760px){.chat-app{grid-template-columns:1fr}.sidebar{display:none}.chat-header{height:72px;padding:0 4%;gap:8px}.header-brand{padding:2px 5px}.header-brand img{width:132px;height:52px}.header-title{display:none}.account-actions{gap:6px}.profile-button,.logout-button{padding:9px 10px;font-size:10px}.message-area{padding:35px 6% 20px;justify-content:center}.composer-wrap{padding:10px 5% 20px}.suggestions{grid-template-columns:1fr}.welcome{padding-bottom:20px}.welcome h1{font-size:30px}.disclaimer{font-size:8px}.handoff-grid{grid-template-columns:1fr}.care-choice-actions{grid-template-columns:1fr;margin-left:0}.provider-heading{align-items:flex-start;flex-direction:column}.login-modal{padding:32px 22px 24px}}
      `}</style>
    </main>
  )
}
