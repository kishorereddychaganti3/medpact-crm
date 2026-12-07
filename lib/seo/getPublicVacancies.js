import { createClient } from "@supabase/supabase-js"

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !key) {
    throw new Error("Supabase server configuration is missing")
  }

  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}

/**
 * Loads only public vacancy fields.
 *
 * IMPORTANT:
 * Hospital names and other hospital-identifying fields are deliberately
 * not selected or returned from this function.
 */
export async function getPublicVacancies() {
  try {
    const supabase = getSupabase()

    const { data, error } = await supabase
      .from("requirements")
      .select(`
        id,
        entry_date,
        created_at,
        positions,
        experience_required,
        city,
        state,
        location,
        hospital_id,
        specialty_id,
        specialties(name)
      `)
      .ilike("status", "open")
      .or("is_active.is.null,is_active.eq.true")
      .order("entry_date", {
        ascending: false,
        nullsFirst: false,
      })
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Public vacancies query failed:", error.message)
      return {
        vacancies: [],
        error: "Unable to load current vacancies. Please try again later.",
      }
    }

    const requirements = data || []
    const hospitalIds = [
      ...new Set(
        requirements
          .map((item) => item.hospital_id)
          .filter((id) => id != null)
      ),
    ]

    const hospitalLocationMap = {}

    if (hospitalIds.length > 0) {
      const { data: hospitals, error: hospitalError } = await supabase
        .from("hospitals")
        .select(`
          id,
          cities(name),
          states!fk_hospital_state(name)
        `)
        .in("id", hospitalIds)

      if (hospitalError) {
        console.error(
          "Public vacancy state lookup failed:",
          hospitalError.message
        )
        return {
          vacancies: [],
          error: "Unable to load vacancy locations. Please try again later.",
        }
      }

      ;(hospitals || []).forEach((hospital) => {
        hospitalLocationMap[String(hospital.id)] = {
          city: hospital.cities?.name || "",
          state: hospital.states?.name || "",
        }
      })
    }

    const vacancies = requirements.map((item) => {
      const requirementState = String(item.state || "").trim()
      const hospitalLocation = hospitalLocationMap[String(item.hospital_id)] || {}
      const hospitalState = String(hospitalLocation.state || "").trim()
      const hospitalCity = String(hospitalLocation.city || "").trim()

      const resolvedState = requirementState || hospitalState

      return {
        id: item.id,
        title: item.specialties?.name || "Medical Professional",
        specialty: item.specialties?.name || "Not specified",
        city: item.city || hospitalCity || item.location || "",
        state: resolvedState,
        positions: item.positions ?? null,
        experienceRequired: item.experience_required ?? null,
        date: item.entry_date || item.created_at || null,
      }
    })

    return {
      vacancies,
      error: "",
    }
  } catch (error) {
    console.error("Public vacancies server error:", error.message)

    return {
      vacancies: [],
      error: "Unable to load current vacancies. Please try again later.",
    }
  }
}
