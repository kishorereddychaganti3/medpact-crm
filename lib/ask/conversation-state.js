const FLOW_STATES = new Set([
  "conversation", "awaiting_care_choice", "awaiting_city", "searching_directory",
  "showing_results", "online_options", "human_handoff", "completed"
])
const PROVIDER_INTENTS = new Set(["none", "doctors", "hospitals", "doctors_and_hospitals"])
const CARE_PATHS = new Set(["none", "online", "human", "nearby"])

export function createInitialAskState() {
  return {
    current_concern: "",
    clinical_specialty: "",
    preferred_city: "",
    provider_intent: "none",
    flow_state: "conversation",
    selected_care_path: "none",
    last_search_city: "",
    last_search_specialty: "",
    last_search_at: null,
    state_version: 0,
    metadata: {}
  }
}

function clean(value, max = 200) {
  return typeof value === "string" ? value.trim().slice(0, max) : ""
}

function valid(value, allowed, fallback) {
  return allowed.has(value) ? value : fallback
}

export function isAskLocationOnlyMessage(value) {
  const text = clean(value, 300).toLowerCase()
  if (!text || text.length > 100) return false
  return /^(?:in|near|around|at)\s+[\p{L}\p{N}][\p{L}\p{N}\s,.'-]{1,70}[.!?]*$/u.test(text)
    || /^[\p{L}][\p{L}\s.'-]{1,45},?\s*(?:andhra pradesh|telangana|india)?[.!?]*$/u.test(text)
}

export function transitionAskConversation(currentState, input = {}) {
  const current = { ...createInitialAskState(), ...(currentState || {}) }
  current.flow_state = valid(current.flow_state, FLOW_STATES, "conversation")
  current.provider_intent = valid(current.provider_intent, PROVIDER_INTENTS, "none")
  current.selected_care_path = valid(current.selected_care_path, CARE_PATHS, "none")
  current.metadata = current.metadata && typeof current.metadata === "object" && !Array.isArray(current.metadata) ? current.metadata : {}

  const message = clean(input.message, 2000)
  const concern = clean(input.concern, 500)
  const specialty = clean(input.specialty, 120)
  const city = clean(input.city, 120)
  const providerIntent = valid(input.providerIntent, PROVIDER_INTENTS, "none")
  const careChoice = input.careChoice === "online" || input.careChoice === "human" || input.careChoice === "nearby"
    ? input.careChoice : "none"

  if (input.emergency === true) {
    return {
      ...current,
      flow_state: "conversation",
      selected_care_path: "none",
      state_version: Number(current.state_version || 0) + 1,
      metadata: { ...current.metadata, emergency_guidance_required: true }
    }
  }

  // A clearly new clinical concern always replaces the old concern and specialty.
  if (concern) {
    return {
      ...current,
      current_concern: concern,
      clinical_specialty: specialty,
      preferred_city: city,
      provider_intent: providerIntent,
      flow_state: providerIntent !== "none" && city ? "searching_directory" : "awaiting_care_choice",
      selected_care_path: providerIntent !== "none" ? "nearby" : "none",
      last_search_city: "",
      last_search_specialty: "",
      last_search_at: null,
      state_version: Number(current.state_version || 0) + 1,
      metadata: { ...current.metadata, emergency_guidance_required: false }
    }
  }

  if (careChoice === "online") {
    return { ...current, selected_care_path: "online", flow_state: "online_options", state_version: Number(current.state_version || 0) + 1 }
  }
  if (careChoice === "human") {
    return { ...current, selected_care_path: "human", flow_state: "human_handoff", state_version: Number(current.state_version || 0) + 1 }
  }
  if (careChoice === "nearby") {
    const nextCity = city || current.preferred_city
    return {
      ...current,
      preferred_city: nextCity,
      selected_care_path: "nearby",
      provider_intent: providerIntent === "none" ? (current.provider_intent === "none" ? "doctors_and_hospitals" : current.provider_intent) : providerIntent,
      flow_state: nextCity ? "searching_directory" : "awaiting_city",
      state_version: Number(current.state_version || 0) + 1
    }
  }

  // A location-only reply can complete only the currently pending nearby search.
  if (city && (current.flow_state === "awaiting_city" || current.selected_care_path === "nearby")) {
    return {
      ...current,
      preferred_city: city,
      provider_intent: current.provider_intent === "none" ? "doctors_and_hospitals" : current.provider_intent,
      flow_state: "searching_directory",
      state_version: Number(current.state_version || 0) + 1
    }
  }

  if (providerIntent !== "none") {
    return {
      ...current,
      provider_intent: providerIntent,
      preferred_city: city || current.preferred_city,
      selected_care_path: "nearby",
      flow_state: city || current.preferred_city ? "searching_directory" : "awaiting_city",
      state_version: Number(current.state_version || 0) + 1
    }
  }

  if (current.flow_state === "completed") {
    return { ...createInitialAskState(), state_version: Number(current.state_version || 0) + 1 }
  }

  return { ...current, state_version: Number(current.state_version || 0) + 1 }
}

export function validateAskState(state) {
  if (!state || typeof state !== "object") return false
  return FLOW_STATES.has(state.flow_state)
    && PROVIDER_INTENTS.has(state.provider_intent)
    && CARE_PATHS.has(state.selected_care_path)
    && Number.isInteger(Number(state.state_version))
}
