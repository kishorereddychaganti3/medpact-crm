import test from "node:test"
import assert from "node:assert/strict"
import { inferAskClinicalSpecialty } from "../lib/ask-clinical-catalogue.js"

const cases = [
  ["legs and feet", "Orthopedics"],
  ["pain in my knees", "Orthopedics"],
  ["intestines", "Gastroenterology"],
  ["heart problem", "Cardiology"],
  ["kidney disease", "Nephrology"],
  ["ear pain", "ENT"],
  ["frequent headaches", "Neurology"],
  ["diabetes", "Endocrinology"],
  ["skin rash", "Dermatology"],
  ["blurry vision", "Ophthalmology"],
  ["urinary problem", "Urology"],
  ["pregnancy", "Obstetrics"],
  ["child fever", "Pediatrics"]
]

for (const [input, expected] of cases) {
  test(`classifies "${input}" as ${expected}`, () => {
    assert.equal(inferAskClinicalSpecialty(input), expected)
  })
}

test("does not map general tooth pain to an unavailable dentist specialty", () => {\n  assert.equal(inferAskClinicalSpecialty("tooth pain"), "")\n})\n\ntest("does not invent a specialty for vague wording", () => {
  assert.equal(inferAskClinicalSpecialty("I don't feel well"), "")
})

test("respects the supplied database specialty catalogue", () => {
  assert.equal(inferAskClinicalSpecialty("frequent headaches", ["General Medicine"]), "")
})
