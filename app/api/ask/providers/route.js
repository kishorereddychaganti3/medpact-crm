import { z } from "zod"
import { getAskAdminSupabase, geocodeAskLocation, haversineAskKm, normalizeAskLocation } from "../../../../lib/ask-server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const schema = z.object({
  message: z.string().trim().min(1).max(2000),
  context: z.string().trim().max(16000).optional().default(""),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional()
}).strict()

function inferSpecialty(text, specialties) {
  // Patient language -> the exact specialty labels used in Medpact's database.
  // Keep specific clinical pathways ahead of broad/general matches.
  const pathways = [
    ["Neurology", ["headache", "headaches", "migraine", "migraines", "dizziness", "lightheadedness", "vertigo", "seizure", "epilepsy", "stroke", "transient ischaemic attack", "tia", "numbness", "tingling", "tremor", "shaking", "memory loss", "confusion", "facial palsy", "trigeminal neuralgia", "multiple sclerosis", "parkinson", "neuropathy", "sciatica", "nerve pain"]],
    ["Cardiology", ["cardiac", "cardiology", "cardiologist", "heart hospital", "heart care", "chest pain", "chest tightness", "palpitations", "heart racing", "irregular heartbeat", "high blood pressure", "hypertension", "angina", "heart failure", "heart disease", "atrial fibrillation", "low blood pressure", "hypotension", "high cholesterol"]],
    ["Pulmonology", ["breathlessness", "shortness of breath", "breathing difficulty", "wheezing", "persistent cough", "chronic cough", "asthma", "copd", "bronchitis", "pneumonia", "lung infection", "sleep apnoea", "sleep apnea", "tuberculosis", "tb"]],
    ["Gastroenterology", ["stomach ache", "stomachache", "abdominal pain", "tummy pain", "indigestion", "heartburn", "acid reflux", "gord", "gerd", "bloating", "constipation", "diarrhoea", "diarrhea", "vomiting", "nausea", "irritable bowel", "ibs", "crohn", "ulcerative colitis", "coeliac", "celiac", "gastroenteritis"]],
    ["Orthopedics", ["legs", "leg", "feet", "foot", "lower limb", "lower limbs", "calf", "calves", "shin", "shins", "back problems", "neck problems", "neck pain", "back pain", "knee problems", "knee pain", "ankle problems", "ankle pain", "shoulder problems", "shoulder pain", "hip problems", "hip pain", "elbow problems", "wrist pain", "foot pain", "heel pain", "fracture", "sprain", "strain", "arthritis", "osteoarthritis", "osteoporosis", "carpal tunnel", "tennis elbow", "frozen shoulder", "sciatica"]],
    ["ENT", ["earache", "ear pain", "hearing loss", "tinnitus", "ringing in ears", "sinusitis", "blocked nose", "nasal blockage", "nosebleed", "sore throat", "tonsillitis", "laryngitis", "hoarse voice", "voice problem", "swallowing difficulty", "vertigo", "labyrinthitis", "meniere"]],
    ["Dermatology", ["itchy skin", "itching", "skin rash", "rashes", "eczema", "psoriasis", "acne", "pimples", "hives", "urticaria", "fungal infection", "ringworm", "scabies", "warts", "hair loss", "hair fall", "alopecia", "skin lesion", "skin infection", "cellulitis"]],
    ["Nephrology", ["kidney", "kidneys", "kidney-related", "nephrology", "nephrologist", "chronic kidney disease", "kidney disease", "kidney failure", "renal", "renal disease", "dialysis", "kidney infection", "creatinine", "protein in urine"]],
    ["Urology", ["kidney stones", "kidney stone", "urinary tract infection", "uti", "cystitis", "urinary incontinence", "urine leakage", "blood in urine", "painful urination", "burning urination", "prostate enlargement", "erectile dysfunction", "testicular lump"]],
    ["Endocrinology", ["diabetes", "type 1 diabetes", "type 2 diabetes", "high blood sugar", "low blood sugar", "hypoglycaemia", "hyperglycaemia", "thyroid", "underactive thyroid", "overactive thyroid", "goitre", "obesity", "excessive thirst", "hormonal imbalance"]],
    ["Gynecology", ["endometriosis", "fibroids", "uterine fibroid", "ovarian cyst", "pelvic pain", "pelvic inflammatory disease", "irregular periods", "heavy periods", "menopause", "vaginal discharge", "breast pain", "infertility"]],
    ["Pediatrics", ["fever in children", "child fever", "baby fever", "child cough", "child breathing", "children's health", "child health", "newborn", "infant", "vaccination"]],
    ["Psychiatry", ["anxiety", "depression", "panic disorder", "panic attack", "insomnia", "sleep problem", "bipolar", "ocd", "obsessive compulsive", "ptsd", "psychosis", "eating disorder"]],
    ["Hematology", ["anaemia", "anemia", "iron deficiency", "low platelets", "sickle cell", "blood disorder", "blood clotting"]],
    ["Rheumatology", ["lupus", "rheumatoid arthritis", "joint inflammation", "autoimmune disease", "vasculitis", "fibromyalgia", "gout", "polymyalgia rheumatica"]],
    ["General Surgery", ["gall bladder", "gallbladder", "gall stones", "gallstones", "cholecystectomy", "पित्त की थैली", "पित्त की पथरी", "गॉलब्लैडर", "గాల్ బ్లాడర్", "పిత్తాశయం", "పిత్తాశయంలో రాళ్లు", "appendix", "appendicitis", "hernia", "piles", "hemorrhoids", "fistula", "fissure", "lipoma removal", "cyst removal", "abscess surgery", "intestinal obstruction"]],
    ["Surgical Gastroenterology", ["liver surgery", "pancreas surgery", "pancreatic surgery", "stomach cancer surgery", "intestinal surgery", "colon surgery", "rectal cancer surgery", "gi cancer surgery"]],
    ["Medical Gastroenterology", ["pancreatic", "pancreas", "pancreatic doctor", "pancreatic disease", "acid reflux", "heartburn", "gerd", "ulcer", "gastritis", "indigestion", "ibd", "crohn", "ulcerative colitis", "jaundice", "पीलिया", "फैटी लिवर", "కామెర్లు", "కాలేయ సమస్య", "fatty liver", "liver", "liver health", "liver problem", "hepatitis", "liver disease", "pancreatitis"]],
    ["Gastroenterology", ["stomach", "stomach pain", "intestine", "intestines", "digestive system", "abdominal pain", "digestive problem", "digestive issues", "bowel", "bowel problem", "constipation", "diarrhea", "loose motions", "vomiting"]],
    ["Cardiology", ["heart", "heart health", "heart problem", "heart pain", "chest pain", "heart attack", "heart disease", "palpitations", "सीने में दर्द", "दिल में दर्द", "గుండె నొప్పి", "ఛాతి నొప్పి", "irregular heartbeat", "high blood pressure", "hypertension", "cardiac"]],
    ["Interventional Cardiologist", ["angioplasty", "stent", "coronary intervention"]],
    ["Cardiothoracic Surgery", ["bypass surgery", "heart valve surgery", "open heart surgery", "lung surgery"]],
    ["Neurology", ["brain", "brain health", "nervous system", "headache", "headaches", "सिरदर्द", "माइగ్రेन", "తలనొప్పి", "మైగ్రేన్", "migraine", "seizure", "epilepsy", "stroke", "parkinson", "tremor", "numbness", "neuropathy", "memory loss", "vertigo"]],
    ["Neurosurgery", ["brain tumor surgery", "brain surgery", "spine surgery", "slipped disc surgery", "spinal surgery"]],
    ["Orthopedics", ["orthopedic", "orthopedics", "orthopaedic", "orthopaedics", "bone", "bones", "bone health", "bone problem", "bone concern", "bone pain", "joint", "joints", "joint pain", "knee", "knees", "घुटने में दर्द", "जोड़ों का दर्द", "మోకాలి నొప్పి", "కీళ్ల నొప్పులు", "knee pain", "hip", "hip pain", "leg", "legs", "foot", "feet", "ankle", "ankles", "elbow", "wrist", "back pain", "neck pain", "fracture", "broken bone", "arthritis", "sports injury", "ligament tear", "shoulder", "shoulder pain"]],
    ["Gynecology", ["uterus", "ovary", "ovaries", "female reproductive system", "women's health", "period problem", "irregular periods", "अनियमित पीरियड", "मासिक धर्म", "నెలసరి సమస్య", "పీరియడ్స్ సమస్య", "menstrual", "pcos", "ovarian cyst", "uterine fibroid", "vaginal infection", "endometriosis", "women health", "pregnancy check"]],
    ["Obstetrics", ["pregnancy", "गर्भावस्था", "गर्भवती", "గర్భిణి", "గర్భం", "pregnant", "antenatal", "prenatal", "delivery", "labor pain", "childbirth"]],
    ["Pediatrics", ["child fever", "बच्चे को बुखार", "बच्चों का डॉक्टर", "పిల్లలకు జ్వరం", "పిల్లల డాక్టర్", "baby fever", "child doctor", "children", "infant", "newborn", "baby health", "vaccination"]],
    ["Dermatology", ["skin", "skin rash", "त्वचा पर दाने", "खुजली", "చర్మంపై దద్దుర్లు", "దురద", "skin allergy", "acne", "pimples", "eczema", "psoriasis", "hair", "hair fall", "hair loss", "fungal infection", "itching", "skin disease"]],
    ["Ophthalmology", ["eye", "eyes", "ophthalmologist", "ophthalmology", "vision", "eye pain", "eye infection", "vision problem", "blurry vision", "cataract", "glaucoma", "retina", "eyesight"]],
    ["ENT", ["ear", "ears", "nose", "throat", "voice box", "larynx", "sinus", "sinusitis", "tonsil", "tonsils", "ear pain", "ear infection", "hearing loss", "sinus", "sinusitis", "sore throat", "tonsils", "tonsillitis", "nose bleed", "nasal blockage", "voice problem"]],
    ["Urology", ["kidney stone", "गुर्दे की पथरी", "पेशाब में जलन", "కిడ్నీలో రాళ్లు", "మూత్రంలో మంట", "urinary infection", "uti", "urine problem", "prostate", "bladder problem", "blood in urine", "urinary", "erectile dysfunction"]],
    ["Nephrology", ["kidney", "kidneys", "renal", "kidney health", "kidney problem", "kidney disease", "kidney failure", "dialysis", "creatinine", "nephrotic"]],
    ["Pulmonology", ["lung", "lungs", "respiratory system", "asthma", "दमा", "सांस लेने में दिक्कत", "ఆస్తమా", "ఊపిరి తీసుకోవడంలో ఇబ్బంది", "breathing problem", "shortness of breath", "copd", "pneumonia", "lung disease", "chronic cough", "tuberculosis", "tb"]],
    ["Endocrinology", ["diabetes", "मधुमेह", "शुगर", "थायराइड", "మధుమేహం", "షుగర్", "థైరాయిడ్", "thyroid", "hormone problem", "hormonal imbalance", "goiter", "pituitary"]],
    ["Psychiatry", ["depression", "anxiety", "panic attack", "mental health", "insomnia", "bipolar", "schizophrenia", "stress counselling"]],
    ["Oncology Medical", ["chemotherapy", "cancer treatment", "cancer care", "tumor treatment"]],
    ["Oncology Surgical", ["cancer surgery", "tumor removal", "mastectomy"]],
    ["Hematology", ["anemia", "blood disorder", "low platelets", "bleeding disorder", "blood cancer"]],
    ["Rheumatology", ["rheumatoid arthritis", "lupus", "autoimmune disease", "joint inflammation"]],
    ["Dentist", ["mouth", "tooth", "teeth", "gum", "gums", "dental", "toothache", "tooth pain", "dental pain", "cavity", "gum pain"]],
    ["Oral Surgeon", ["wisdom tooth removal", "jaw surgery", "oral surgery"]],
    ["Emergency Medicine", ["emergency", "accident", "severe injury", "sudden severe pain"]]
  ]
  const normalized = normalizeAskLocation(text)
  const surgeryTerms = ["brain tumor surgery", "brain surgery", "spine surgery", "spinal surgery", "slipped disc surgery"]
  if (surgeryTerms.some(term => normalized.includes(normalizeAskLocation(term)))) {
    const neurosurgery = (specialties || []).find(row => normalizeAskLocation(row.name) === normalizeAskLocation("Neurosurgery"))
    if (neurosurgery) return neurosurgery.name
  }
  for (const [target, terms] of pathways) {
    if (!terms.some(term => normalized.includes(normalizeAskLocation(term)))) continue
    const dbMatch = (specialties || []).find(row => normalizeAskLocation(row.name) === normalizeAskLocation(target))
    if (dbMatch) return dbMatch.name
    // For pathways not represented by an exact label, use the closest available
    // clinically appropriate specialty already present in the Medpact catalogue.
    const aliases = {
      "Medical Gastroenterology": "Gastroenterology",
      "Interventional Cardiologist": "Cardiology",
      "Oncology Surgical": "General Surgery",
      "Oncology Medical": "Oncology Medical",
      "Obstetrics": "Gynecology",
      "Oral Surgeon": "Dentist"
    }
    const fallback = aliases[target]
    if (fallback) {
      const row = (specialties || []).find(item => normalizeAskLocation(item.name) === normalizeAskLocation(fallback))
      if (row) return row.name
    }
  }
  return [...(specialties || [])].map(row => row.name).filter(name => normalizeAskLocation(name) === "ent" ? /(?:^|\\s)ent(?:$|\\s)/.test(normalized) : matchesPhrase(text, name)).sort((a,b) => b.length-a.length)[0] || ""
}

function isLikelyLocationOnly(message) {
  const value = String(message || "").trim().replace(/^(?:yes|okay|ok)\s*[,;:]?\s*/i, "")
  if (!value || value.length > 60 || value.split(/\s+/).length > 5) return false
  return !/\b(?:i|im|i'm|my|having|problem|pain|need|looking|doctor|hospital|specialist|find|search|want|have|about|symptom|symptoms|please|appointment|online|standard|priority)\b/i.test(value)
}

function extractRequestedLocation(message) {
  const value = String(message || "").trim()
  const matches = [...value.matchAll(/\b(?:in|near|around)\s+([A-Za-z][A-Za-z .'-]{1,60})/gi)]
  if (matches.length) {
    const candidate = matches[matches.length - 1][1]
      .replace(/\b(?:please|for me|thanks|thank you)\b.*$/i, "")
      .trim()
    if (candidate && isLikelyLocationOnly(candidate)) return candidate
  }
  return isLikelyLocationOnly(value) ? value.replace(/^(?:yes|okay|ok)\s*[,;:]?\s*/i, "").trim() : ""
}

async function interpretProviderRequest(message, cities, specialties) {
  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) return null
  const cityNames = (cities || []).map(row => row.name)
  const specialtyNames = (specialties || []).map(row => row.name)
  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: process.env.MEDPACT_ASK_MODEL || "gpt-4o-mini",
        instructions: "Classify whether the user is explicitly asking Medpact to FIND, SEARCH FOR, RECOMMEND, CONTACT, BOOK, or SHOW actual doctors/hospitals. Understand any language, script, dialect, code-switching and transliteration. IMPORTANT: A general healthcare question is NOT a provider search. Examples that must return all wants* flags false: Which specialist treats frequent headaches? What doctor should I see for knee pain? What is a neurologist? Can headaches be treated? Which department handles diabetes? These are informational questions; the chat assistant should answer first and then offer to find providers. Set wantsProviders true only when the user clearly requests actual provider discovery, e.g. find me a neurologist, show orthopedic doctors in Vijayawada, I need a hospital, or confirms an offer to search. A city mentioned only as background does not imply provider-search intent. When explicit search intent exists, identify doctor/hospital/both, correct obvious spelling mistakes, phonetic spellings, transliterations and common alternate names in city names and medical problems, then map the corrected care need to the closest exact specialty and corrected location to an exact listed city. Use the supplied city and specialty catalogues as the only allowed outputs; never invent a city or specialty. For example, trivendrum/trivandrum means Thiruvananthapuram if that city is listed, cardic means cardiac/cardiology, and common misspellings of Chennai or Cardiology should be corrected. If two interpretations are plausible, ask for clarification rather than guessing. If intent is uncertain, return false flags. Return only JSON keys wantsProviders, wantsDoctors, wantsHospitals, city, specialty.",
        input: JSON.stringify({ message, availableCities: cityNames, availableSpecialties: specialtyNames }),
        text: { format: { type: "json_object" } },
        max_output_tokens: 220,
        store: false
      }),
      signal: AbortSignal.timeout(7000),
      cache: "no-store"
    })
    if (!response.ok) return null
    const data = await response.json()
    let output = data.output_text || ""
    if (!output) {
      for (const item of data.output || []) for (const part of item.content || []) if (part.type === "output_text") output = part.text || ""
    }
    const parsed = JSON.parse(output)
    const city = cityNames.find(name => normalizeAskLocation(name) === normalizeAskLocation(parsed.city)) || ""
    const specialty = specialtyNames.find(name => normalizeAskLocation(name) === normalizeAskLocation(parsed.specialty)) || ""
    return {
      wantsProviders: parsed.wantsProviders === true,
      wantsDoctors: parsed.wantsDoctors === true,
      wantsHospitals: parsed.wantsHospitals === true,
      city,
      specialty
    }
  } catch {
    return null
  }
}

function matchesPhrase(text, value) {
  const a = normalizeAskLocation(text)
  const b = normalizeAskLocation(value)
  return !!b && (a.includes(b) || b.split(" ").every(word => a.includes(word)))
}

function isRelevantSpecialty(candidate, requested) {
  if (!candidate || !requested) return false
  if (matchesPhrase(candidate, requested) || matchesPhrase(requested, candidate)) return true
  const groups = [
    ["orthopedics", "orthopedic", "orthopaedics", "orthopaedic", "orthopedic surgery", "orthopaedic surgery"],
    ["ophthalmology", "ophthalmologist", "ophthalmic", "eye specialist"],
    ["neurology", "neurologist"],
    ["neurosurgery", "neurosurgeon"],
    ["cardiology", "cardiologist"],
    ["pulmonology", "pulmonologist", "respiratory medicine"],
    ["gastroenterology", "gastroenterologist"],
    ["nephrology", "nephrologist"],
    ["urology", "urologist"],
    ["dermatology", "dermatologist"],
    ["pediatrics", "pediatrician", "paediatrics", "paediatrician"],
    ["gynecology", "gynecologist", "gynaecology", "gynaecologist"],
    ["obstetrics", "obstetrician"],
    ["ent", "otolaryngology", "otolaryngologist"],
    ["hematology", "hematologist"],
    ["psychiatry", "psychiatrist"],
    ["dentist", "dental"]
  ]
  const normalize = value => normalizeAskLocation(value)
  const hasAlias = (value, alias) => {
    const normalized = normalize(value)
    return alias === "ent" ? normalized === "ent" || normalized.startsWith("ent ") : normalized === alias || normalized.includes(alias)
  }
  const group = groups.find(aliases => aliases.some(alias => hasAlias(requested, alias)))
  return Boolean(group?.some(alias => hasAlias(candidate, alias)))
}

export async function POST(request) {
  const origin = request.headers.get("origin")
  if (origin) {
    try { if (new URL(origin).origin !== new URL(request.url).origin) return Response.json({ error: "Request origin could not be verified." }, { status: 403 }) }
    catch { return Response.json({ error: "Request origin could not be verified." }, { status: 403 }) }
  }
  let body
  try { body = schema.parse(await request.json()) }
  catch { return Response.json({ success: false, error: "Please provide a valid provider search request." }, { status: 400 }) }

  const currentMessage = body.message
  const text = [body.context, currentMessage].filter(Boolean).join("\n")
  try {
    const db = getAskAdminSupabase()
    const [{ data: cities, error: cityError }, { data: specialties, error: specialtyError }] = await Promise.all([
      db.from("cities").select("id,name").order("name"),
      db.from("specialties").select("name").order("name")
    ])
    if (cityError) throw cityError
    if (specialtyError) throw specialtyError

    const cityAliases = { "bangalore": "Bengaluru", "banagalore": "Bengaluru", "bengaluru": "Bengaluru", "bengalooru": "Bengaluru", "ಬೆಂಗಳೂರು": "Bengaluru", "tambaram": "Chennai", "chromepet": "Chennai", "pallavaram": "Chennai", "velachery": "Chennai", "guindy": "Chennai", "t nagar": "Chennai", "anna nagar": "Chennai", "trivendrum": "Thiruvananthapuram", "trivandrum": "Thiruvananthapuram", "thiruvananthapuram": "Thiruvananthapuram", "തിരുവനന്തപുരം": "Thiruvananthapuram", "గుంటూరు": "Guntur", "गुंटूर": "Guntur", "విజయవాడ": "Vijayawada", "विजयवाड़ा": "Vijayawada", "హైదరాబాద్": "Hyderabad", "हैदराबाद": "Hyderabad", "చెన్నై": "Chennai", "चेन्नई": "Chennai", "బెంగళూరు": "Bengaluru", "बेंगलुरु": "Bengaluru", "ఢిల్లీ": "Delhi", "दिल्ली": "Delhi" }
    const locationPromptInContext = /(?:which|what|preferred)\s+(?:city|location)|tell me .*city|confirm.*(?:city|location|find)|would you like me to search|online consultation now.*nearby doctor|i will search|searching for|let me search|please hold on while i search/i.test(body.context)
    const affirmativeLocationReply = /^(?:yes|yeah|yep|okay|ok|correct|proceed)\b/i.test(currentMessage.trim())
    const locationFollowUp = locationPromptInContext && (affirmativeLocationReply || isLikelyLocationOnly(currentMessage))
    const intentText = locationFollowUp ? text : currentMessage
    const interpreted = await interpretProviderRequest(intentText, cities, specialties)
    // The assistant's city prompt contains the substring "ear" inside "search".
    // Never use assistant-generated location prompts for clinical specialty inference.
    // Context is patient-authored history plus, optionally, the assistant's location question.
    const contextSpecialtyLines = String(body.context || "")
      .split(/\r?\n+/)
      .map(value => value.trim())
      .filter(Boolean)
      .filter(value => !/(?:which|what|preferred)\s+(?:city|location)|tell me .*city|confirm.*(?:city|location|find)|would you like me to search/i.test(value))
      .reverse()
    const latestContextSpecialty = contextSpecialtyLines.map(value => inferSpecialty(value, specialties)).find(Boolean) || ""
    const currentSpecialty = inferSpecialty(currentMessage, specialties)
    // Explicit headache and migraine requests must resolve to Neurology, not an unrelated model guess or older topic.
    const headacheMention = /\b(?:headache|headaches|migraine|migraines)\b/i.test(text)
    // Digestive anatomy and bowel concerns must resolve to gastroenterology before any AI fallback.
    const digestiveMention = /\b(?:intestin(?:e|es|al)|bowel|digestive|stomach|gastric|gastroenterolog(?:y|ist)|colon|colitis|constipation|diarrh(?:ea|oea)|abdominal)\b/i.test(text)
    const gastroSpecialty = (specialties || []).find(row => /^(gastroenterology|medical gastroenterology)$/i.test(String(row.name || "").trim()))?.name || ""
    const neurologySpecialty = (specialties || []).find(row => /^(neurology|neurologist)$/i.test(String(row.name || "").trim()))?.name || ""
    const requestedLocation = extractRequestedLocation(currentMessage)
    const cityAliasTarget = Object.entries(cityAliases).find(([alias]) => {
      const normalizedMessage = normalizeAskLocation(currentMessage)
      const normalizedAlias = normalizeAskLocation(alias)
      return normalizedMessage === normalizedAlias || normalizedMessage.includes(normalizedAlias)
    })?.[1] || ""
    const cityFromCurrent = [...(cities || [])].map(row => row.name).filter(name => matchesPhrase(currentMessage, name)).sort((a,b) => b.length-a.length)[0]
    const cityFromContext = [...(cities || [])].map(row => row.name).filter(name => matchesPhrase(body.context, name)).sort((a,b) => b.length-a.length)[0]
    const city = cityFromCurrent
      || (cities || []).find(row => normalizeAskLocation(row.name) === normalizeAskLocation(cityAliasTarget))?.name
      || (cities || []).find(row => ["trivandrum", "thiruvananthapuram"].includes(normalizeAskLocation(row.name)) && ["trivendrum", "trivandrum", "thiruvananthapuram"].includes(normalizeAskLocation(currentMessage)))?.name
      || interpreted?.city
      || cityFromContext
      || ""
    // A newly stated concern overrides older topics; location-only replies inherit the latest unresolved concern.
    const specialty = (headacheMention && neurologySpecialty) || (digestiveMention && gastroSpecialty) || currentSpecialty || (locationFollowUp ? latestContextSpecialty : (interpreted?.specialty || latestContextSpecialty)) || ""
    const regexHospitalAsk = /\b(hospital|hospitals|cardiac hospital|maternity hospital|emergency hospital)\b|ఆసుపత్రి|హాస్పిటల్|अस्पताल/i.test(intentText)
    const regexDoctorAsk = /\b(doctor|doctors|specialist|specialists|cardiologist|orthopedic|orthopaedic|gynecologist|gynaecologist|neurologist|surgeon|physician)\b|డాక్టర్|వైద్యుడు|డాక్టర్లు|डॉक्टर|चिकित्सक/i.test(intentText)
    const confirmedSearch = /^(?:yes|yeah|yep|sure|okay|ok|please|go ahead|search|yeah search|yes search|find them|proceed)(?:\s+please)?[.! ]*$/i.test(currentMessage.trim())
    // A new city such as "what about in Guntur?" continues an already-selected directory search.
    const priorDirectoryChoice = /\b(?:find nearby doctors|find nearby hospitals|find nearby doctors and hospitals|search for nearby doctors|search for nearby hospitals|nearby doctors and hospitals)\b/i.test(body.context)
    const cityFollowUp = Boolean(cityFromCurrent || requestedLocation) && /\b(?:what about|how about|in|near|around|try|search)\b/i.test(currentMessage)
    const priorSearchOffer = /(?:i will search|searching for|let me search|please hold on while i search)/i.test(body.context)
    const continuingDirectorySearch = priorDirectoryChoice && (locationFollowUp || cityFollowUp)
    const isHospitalAsk = Boolean(interpreted?.wantsHospitals || regexHospitalAsk || (confirmedSearch && priorSearchOffer && /hospital/i.test(body.context)) || (continuingDirectorySearch && /hospital/i.test(body.context)))
    const isDoctorAsk = Boolean(interpreted?.wantsDoctors || regexDoctorAsk || (confirmedSearch && priorSearchOffer && /doctor|specialist/i.test(body.context)) || (continuingDirectorySearch && /doctor|specialist/i.test(body.context)))
    if (!isDoctorAsk && !isHospitalAsk && !interpreted?.wantsProviders) return Response.json({ success: true, searched: false, doctors: [], hospitals: [] })
    const locationName = city || requestedLocation
    const hasCoordinates = Number.isFinite(body.latitude) && Number.isFinite(body.longitude)
    if (!locationName && !hasCoordinates) {
      return Response.json({ success: true, searched: true, needsLocation: true, specialty, doctors: [], hospitals: [] })
    }

    const originPoint = hasCoordinates
      ? { latitude: body.latitude, longitude: body.longitude }
      : locationName ? await geocodeAskLocation(db, `${locationName}, India`) : null

    // A strict 100 km promise requires a verified origin coordinate. If the city
    // cannot be geocoded, ask for a nearby major city instead of treating all
    // same-city records as distance zero.
    if (!originPoint) {
      return Response.json({ success: true, searched: true, needsLocation: true, locationUnresolved: true, city: requestedLocation || city, specialty, doctors: [], hospitals: [] })
    }

    const cityKey = normalizeAskLocation(city)
    const nearbyCityKeys = new Set(
      ["vizag", "visakhapatnam"].includes(cityKey)
        ? ["vizag", "visakhapatnam"]
        : cityKey ? [cityKey] : []
    )
    const matchedCities = (cities || []).filter(row => nearbyCityKeys.has(normalizeAskLocation(row.name)))
    const matchedCityIds = new Set(matchedCities.map(row => Number(row.id)))
    const matchedCity = matchedCities[0] || null
    const doctorQuery = db.from("doctors")
      .select("id,name,specialty,specialty_id,city,city_id,state,state_id,current_location,experience_years,availability_status,ask_public_directory_latitude,ask_public_directory_longitude,medpact_score,specialties(name)")
      .eq("ask_public_directory_enabled", true)
      .limit(500)
    const hospitalQuery = db.from("hospitals")
      .select("id,hospital_name,city,state,city_id,state_id,hospital_type,status,ask_public_directory_latitude,ask_public_directory_longitude,medpact_score")
      .eq("ask_public_directory_enabled", true)
      .eq("status", "active")
      .limit(500)
    if (matchedCityIds.size) {
      const cityIds = [...matchedCityIds]
      if (!specialty) doctorQuery.in("city_id", cityIds)
      hospitalQuery.in("city_id", cityIds)
    }
    const [doctorResult, hospitalResult] = await Promise.all([doctorQuery, hospitalQuery])
    if (doctorResult.error) throw doctorResult.error
    if (hospitalResult.error) throw hospitalResult.error

    // Resolve normalized city/state IDs before calculating distance.
    const [{ data: cityRows, error: citiesError }, { data: stateRows, error: statesError }] = await Promise.all([
      db.from("cities").select("id,name,state_id"),
      db.from("states").select("id,name")
    ])
    if (citiesError) throw citiesError
    if (statesError) throw statesError
    const cityById = new Map((cityRows || []).map(row => [Number(row.id), row]))
    const stateById = new Map((stateRows || []).map(row => [Number(row.id), row]))
    const doctorsWithLocation = (doctorResult.data || []).map(row => {
      const cityRow = cityById.get(Number(row.city_id))
      const stateRow = stateById.get(Number(row.state_id)) || stateById.get(Number(cityRow?.state_id))
      return { ...row, city: row.city || cityRow?.name || row.current_location || "", state: row.state || stateRow?.name || "" }
    })
    const hospitalsWithLocation = (hospitalResult.data || []).map(row => {
      const cityRow = cityById.get(Number(row.city_id))
      const stateRow = stateById.get(Number(row.state_id)) || stateById.get(Number(cityRow?.state_id))
      return { ...row, city: row.city || cityRow?.name || "", state: row.state || stateRow?.name || "" }
    })

    // A request for either category returns both doctors and hospitals.
    const wantsProviders = isDoctorAsk || isHospitalAsk
    const doctorCandidates = wantsProviders ? doctorsWithLocation : []
    // Exclude clearly specialty-specific hospitals that do not match the request.
    // General/multispecialty hospitals remain eligible.
    const hospitalCandidates = wantsProviders
      ? hospitalsWithLocation.filter(row => {
          if (!specialty) return true
          const hospitalSpecialty = inferSpecialty(`${row.hospital_name || ""} ${row.hospital_type || ""}`, specialties)
          return !hospitalSpecialty || isRelevantSpecialty(hospitalSpecialty, specialty)
        })
      : []
    const relevantDoctorCandidates = specialty
      ? doctorCandidates.filter(row => [row.specialty, row.specialties?.name].some(value => isRelevantSpecialty(value, specialty)))
      : doctorCandidates
    const all = [
      ...relevantDoctorCandidates.map(row => ({ kind: "doctor", row, city: row.city || row.current_location })),
      ...hospitalCandidates.map(row => ({ kind: "hospital", row, city: row.city }))
    ]
    const results = { doctors: [], hospitals: [] }
    const baseRadiusKm = 100
    const expandedSearch = false
    const searchRadiusKm = baseRadiusKm
    const geocodeCache = new Map()
    for (const item of all) {
      const row = item.row
      let point = null
      let distance = 0
      if (!originPoint && matchedCityIds.has(Number(row.city_id))) {
        distance = 0
      } else if (!originPoint) {
        continue
      }
      const lat = Number(row.ask_public_directory_latitude)
      const lon = Number(row.ask_public_directory_longitude)
      if (Number.isFinite(lat) && Number.isFinite(lon) && row.ask_public_directory_latitude !== null && row.ask_public_directory_longitude !== null) {
        point = { latitude: lat, longitude: lon }
      } else {
        const key = normalizeAskLocation(`${item.city || ""}, ${row.state || ""}, India`)
        if (!geocodeCache.has(key)) geocodeCache.set(key, geocodeAskLocation(db, `${item.city}, ${row.state || ""}, India`))
        point = await geocodeCache.get(key)
      }
      if (originPoint) {
        if (!point) continue
        distance = haversineAskKm(originPoint, point)
      }
      const hasExactProviderCoordinates = Number.isFinite(lat) && Number.isFinite(lon) && row.ask_public_directory_latitude !== null && row.ask_public_directory_longitude !== null
      const common = { id: row.id, city: item.city || "", state: row.state || "", distanceKm: Math.round(distance * 10) / 10, locationPrecision: hasExactProviderCoordinates ? "exact" : "city" }
      const result = item.kind === "doctor"
        ? { ...common, name: row.name, specialty: row.specialties?.name || row.specialty || specialty || "Medical specialist", experienceYears: row.experience_years, medpactScore: Number(row.medpact_score) || 94 }
        : { ...common, name: row.hospital_name, hospitalType: row.hospital_type || "Hospital", medpactScore: Number(row.medpact_score) || 94 }
      const target = item.kind === "doctor" ? "doctors" : "hospitals"
      // Never silently return providers outside the advertised search radius.
      if (!originPoint || distance <= searchRadiusKm) results[target].push(result)
    }
    results.doctors.sort((a,b) => specialty
      ? a.distanceKm-b.distanceKm || b.medpactScore-a.medpactScore
      : b.medpactScore-a.medpactScore || a.distanceKm-b.distanceKm)
    results.hospitals.sort((a,b) => b.medpactScore-a.medpactScore || a.distanceKm-b.distanceKm)
    return Response.json({
      success: true, searched: true, city: locationName, specialty, radiusKm: searchRadiusKm, expandedSearch,
      distanceMethod: "Straight-line distance calculated from mapped coordinates.",
      doctors: results.doctors.slice(0, 3),
      hospitals: results.hospitals.slice(0, 3),
      noResults: results.doctors.length === 0 && results.hospitals.length === 0
    })
  } catch (error) {
    console.error("Ask provider search failed:", error?.message || error)
    return Response.json({ success: false, error: "We couldn't complete the nearby provider search. Please try again." }, { status: 500 })
  }
}
