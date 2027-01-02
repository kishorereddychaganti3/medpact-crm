/**
 * Medpact Ask clinical specialty catalogue.
 *
 * Canonical labels are copied from public.specialties in the Medpact database.
 * Aliases are patient-language terms only; they must resolve to one of these
 * exact labels. Never use an alias as a database specialty value.
 *
 * This catalogue deliberately excludes non-clinical directory categories such
 * as Hospital Administrator, Nurse, Lab Technician and Pharmacist.
 */

export const ASK_CLINICAL_SPECIALTIES = Object.freeze([
  "Anesthesiology",
  "Cardiology",
  "Cardiothoracic Surgery",
  "Critical Care",
  "Dermatology",
  "Cosmetology",
  "Emergency Medicine",
  "Endocrinology",
  "Endodontist",
  "ENT",
  "Family Medicine",
  "Fetal Medicine",
  "Gastroenterology",
  "General Medicine",
  "General Surgery",
  "Geriatrics",
  "Gynecology",
  "Hematology",
  "Infertility Specialist",
  "Intensivist",
  "Interventional Cardiologist",
  "Interventional Radiology",
  "Medical Gastroenterology",
  "Neonatology",
  "Naturopathy",
  "Nephrology",
  "Neurology",
  "Neurosurgery",
  "Obstetrics",
  "Oncology Medical",
  "Oncology Radiation",
  "Oncology Surgical",
  "Ophthalmology",
  "Oral Surgeon",
  "Orthopedics",
  "Pain Medicine",
  "Paediatric Intensive",
  "Pediatric Surgery",
  "Pediatrics",
  "Periodontist",
  "Physiotherapy",
  "Plastic Surgery",
  "Prosthodontist",
  "Psychiatry",
  "Pulmonology",
  "Radiology",
  "Rehabilitation Medicine",
  "Rheumatology",
  "Sports Medicine",
  "Surgical Gastroenterology",
  "Urology",
  "Vascular Surgery"
])

/**
 * Patient wording -> exact Medpact database specialty labels.
 * Keep mappings explicit and clinically narrow. Ambiguous symptoms should be
 * clarified or routed to General Medicine rather than guessed.
 */
export const ASK_SPECIALTY_ALIASES = Object.freeze({
  "Anesthesiology": ["anaesthesia", "anesthesia", "anaesthesiologist", "anesthesiologist"],
  "Cardiology": ["heart", "cardiac", "cardiology", "cardiologist", "palpitations", "heart rhythm"],
  "Cardiothoracic Surgery": ["heart surgery", "bypass surgery", "open heart surgery", "heart valve surgery", "lung surgery"],
  "Cosmetology": ["cosmetic medicine", "cosmetic treatment"],
  "Dermatology": ["skin", "skin rash", "rash", "itching", "eczema", "psoriasis", "acne", "hair loss", "hair fall"],
  "Emergency Medicine": ["emergency", "accident", "severe injury"],
  "Endocrinology": ["diabetes", "blood sugar", "thyroid", "hormone problem", "hormonal imbalance"],
  "Endodontist": ["root canal", "endodontics"],
  "ENT": ["ear", "ears", "nose", "throat", "sinus", "sinuses", "tonsil", "hearing loss", "tinnitus", "voice box"],
  "Family Medicine": ["family doctor", "primary care", "primary healthcare"],
  "Gastroenterology": ["stomach", "intestine", "intestines", "bowel", "digestive system", "digestive issue", "digestive problem", "abdominal pain", "constipation", "diarrhea", "diarrhoea", "indigestion", "acid reflux", "gastritis", "ulcer"],
  "General Medicine": ["general physician", "physician", "fever", "common illness", "general health check"],
  "General Surgery": ["hernia", "appendix", "appendicitis", "gallstones", "piles", "hemorrhoids", "fistula", "fissure"],
  "Gynecology": ["uterus", "ovary", "ovaries", "period problem", "menstrual problem", "pcos", "pelvic pain", "women's health"],
  "Hematology": ["anemia", "anaemia", "blood disorder", "low platelets", "bleeding disorder"],
  "Medical Gastroenterology": ["liver disease", "hepatitis", "fatty liver", "jaundice", "pancreatitis"],
  "Neonatology": ["newborn baby", "newborn care", "premature newborn"],
  "Naturopathy": ["naturopath", "naturopathy"],
  "Nephrology": ["kidney disease", "kidney failure", "renal disease", "dialysis", "creatinine"],
  "Neurology": ["headache", "headaches", "migraine", "migraines", "seizure", "epilepsy", "stroke", "nerve pain", "numbness", "tingling", "tremor", "parkinson"],
  "Neurosurgery": ["brain surgery", "spine surgery", "spinal surgery", "brain tumor surgery"],
  "Obstetrics": ["pregnancy", "pregnant", "antenatal", "prenatal", "delivery", "childbirth"],
  "Oncology Medical": ["chemotherapy", "medical cancer treatment", "cancer medicine"],
  "Oncology Radiation": ["radiotherapy", "radiation therapy"],
  "Oncology Surgical": ["cancer surgery", "tumor removal surgery"],
  "Ophthalmology": ["eye", "eyes", "vision", "eyesight", "cataract", "glaucoma", "retina"],
  "Oral Surgeon": ["jaw surgery", "oral surgery", "wisdom tooth surgery"],
  "Orthopedics": ["bone", "bones", "joint", "joints", "knee", "knees", "leg", "legs", "foot", "feet", "ankle", "ankles", "calf", "calves", "shin", "shins", "lower limb", "lower limbs", "back pain", "neck pain", "shoulder pain", "hip pain", "fracture", "sprain", "sports injury", "arthritis"],
  "Pain Medicine": ["pain management", "chronic pain"],
  "Pediatric Surgery": ["child surgery", "paediatric surgery", "pediatric surgery"],
  "Paediatric Intensive": ["paediatric intensive care", "pediatric intensive care"],
  "Pediatrics": ["child", "children", "baby", "infant", "child fever", "child health", "paediatrician", "pediatrician"],
  "Periodontist": ["gum specialist", "periodontics"],
  "Physiotherapy": ["physiotherapist", "physical therapy", "physiotherapy"],
  "Plastic Surgery": ["plastic surgeon", "reconstructive surgery", "burn reconstruction"],
  "Prosthodontist": ["dentures", "dental implants", "prosthodontics"],
  "Psychiatry": ["mental health", "depression", "anxiety", "panic attack", "bipolar", "psychosis"],
  "Pulmonology": ["lung", "lungs", "breathing problem", "shortness of breath", "asthma", "copd", "persistent cough", "wheezing"],
  "Radiology": ["radiologist", "medical imaging"],
  "Rehabilitation Medicine": ["rehabilitation", "physical rehabilitation"],
  "Rheumatology": ["rheumatoid arthritis", "lupus", "autoimmune disease", "joint inflammation", "gout"],
  "Sports Medicine": ["sports injury", "athletic injury", "exercise injury"],
  "Surgical Gastroenterology": ["intestinal surgery", "colon surgery", "stomach cancer surgery", "pancreas surgery", "liver surgery"],
  "Urology": ["kidney stone", "kidney stones", "urinary problem", "urine problem", "urinary infection", "uti", "prostate", "bladder problem", "painful urination"],
  "Vascular Surgery": ["varicose veins", "vascular disease", "arterial disease", "blood vessel surgery"]
})

export function normalizeAskSpecialtyText(value) {
  return String(value || "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ")
}

const normalizedCanonical = new Map(
  ASK_CLINICAL_SPECIALTIES.map(name => [normalizeAskSpecialtyText(name), name])
)

export function resolveAskCanonicalSpecialty(value) {
  return normalizedCanonical.get(normalizeAskSpecialtyText(value)) || null
}

export function inferAskClinicalSpecialty(text, availableSpecialties = ASK_CLINICAL_SPECIALTIES) {
  const normalized = normalizeAskSpecialtyText(text)
  if (!normalized) return ""

  const available = new Map((availableSpecialties || []).map(value => {
    const name = typeof value === "string" ? value : value?.name
    return [normalizeAskSpecialtyText(name), name]
  }).filter(([key, value]) => key && value))

  const exact = resolveAskCanonicalSpecialty(text)
  if (exact && available.has(normalizeAskSpecialtyText(exact))) return available.get(normalizeAskSpecialtyText(exact))

  const matches = []
  for (const [canonical, aliases] of Object.entries(ASK_SPECIALTY_ALIASES)) {
    const databaseLabel = available.get(normalizeAskSpecialtyText(canonical))
    if (!databaseLabel) continue
    for (const alias of aliases) {
      const phrase = normalizeAskSpecialtyText(alias)
      if (!phrase) continue
      const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
      if (new RegExp("(^| )" + escaped + "( |$)", "u").test(normalized)) {
        matches.push({ name: databaseLabel, length: phrase.length })
      }
    }
  }
  matches.sort((a, b) => b.length - a.length)
  if (!matches.length) return ""
  if (matches[1] && matches[0].length === matches[1].length && matches[0].name !== matches[1].name) return ""
  return matches[0].name
}
