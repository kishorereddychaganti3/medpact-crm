import test from "node:test"
import assert from "node:assert/strict"
import {
  createInitialAskState,
  isAskLocationOnlyMessage,
  transitionAskConversation,
  validateAskState
} from "../lib/ask/conversation-state.js"

test("starts with the database-compatible neutral state", () => {
  const state = createInitialAskState()
  assert.equal(state.flow_state, "conversation")
  assert.equal(state.provider_intent, "none")
  assert.equal(state.selected_care_path, "none")
  assert.equal(state.state_version, 0)
  assert.equal(validateAskState(state), true)
})

test("a new concern replaces the previous specialty and clears stale search context", () => {
  const previous = {
    ...createInitialAskState(),
    current_concern: "knee pain",
    clinical_specialty: "Orthopedics",
    preferred_city: "Vijayawada",
    last_search_city: "Vijayawada",
    last_search_specialty: "Orthopedics",
    flow_state: "showing_results"
  }
  const next = transitionAskConversation(previous, {
    concern: "frequent headaches",
    specialty: "Neurology"
  })
  assert.equal(next.current_concern, "frequent headaches")
  assert.equal(next.clinical_specialty, "Neurology")
  assert.equal(next.last_search_city, "")
  assert.equal(next.last_search_specialty, "")
  assert.equal(next.flow_state, "awaiting_care_choice")
})

test("nearby choice without a city waits for a preferred city", () => {
  const next = transitionAskConversation({
    ...createInitialAskState(),
    current_concern: "knee pain",
    clinical_specialty: "Orthopedics",
    flow_state: "awaiting_care_choice"
  }, { careChoice: "nearby" })
  assert.equal(next.flow_state, "awaiting_city")
  assert.equal(next.selected_care_path, "nearby")
})

test("a city-only reply resumes only the pending nearby search", () => {
  const previous = {
    ...createInitialAskState(),
    current_concern: "knee pain",
    clinical_specialty: "Orthopedics",
    selected_care_path: "nearby",
    provider_intent: "doctors_and_hospitals",
    flow_state: "awaiting_city"
  }
  const next = transitionAskConversation(previous, { city: "Guntur", message: "Guntur" })
  assert.equal(next.current_concern, "knee pain")
  assert.equal(next.clinical_specialty, "Orthopedics")
  assert.equal(next.preferred_city, "Guntur")
  assert.equal(next.flow_state, "searching_directory")
})

test("online and human choices are mutually distinct from nearby search", () => {
  const state = { ...createInitialAskState(), current_concern: "headaches", clinical_specialty: "Neurology" }
  const online = transitionAskConversation(state, { careChoice: "online" })
  const human = transitionAskConversation(state, { careChoice: "human" })
  assert.equal(online.flow_state, "online_options")
  assert.equal(online.selected_care_path, "online")
  assert.equal(human.flow_state, "human_handoff")
  assert.equal(human.selected_care_path, "human")
})

test("emergency input clears care-path routing and requests emergency guidance", () => {
  const state = { ...createInitialAskState(), flow_state: "awaiting_city", selected_care_path: "nearby" }
  const next = transitionAskConversation(state, { emergency: true })
  assert.equal(next.flow_state, "conversation")
  assert.equal(next.selected_care_path, "none")
  assert.equal(next.metadata.emergency_guidance_required, true)
})

test("location-only message detector accepts a city but rejects clinical text", () => {
  assert.equal(isAskLocationOnlyMessage("Guntur"), true)
  assert.equal(isAskLocationOnlyMessage("in Vijayawada"), true)
  assert.equal(isAskLocationOnlyMessage("I have severe knee pain"), false)
})
