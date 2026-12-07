"use client"

import { useEffect } from "react"

/**
 * Loads the Medpact recruitment site's Google Tag Manager container.
 * Configure NEXT_PUBLIC_GTM_ID in Vercel only after the GTM container and
 * the site's consent/privacy configuration have been reviewed.
 */
export default function GoogleTagManager() {
  useEffect(() => {
    const host = window.location.hostname.toLowerCase()
    const isRecruitmentSite = host === "www.medpact.in" || host === "medpact.in"

    if (!isRecruitmentSite) return

    const containerId = process.env.NEXT_PUBLIC_GTM_ID
    if (!containerId || !/^GTM-[A-Z0-9]+$/.test(containerId)) return
    if (document.querySelector('script[data-medpact-gtm="true"]')) return

    window.dataLayer = window.dataLayer || []
    window.dataLayer.push({
      "gtm.start": Date.now(),
      event: "gtm.js",
    })

    const script = document.createElement("script")
    script.async = true
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(containerId)}`
    script.dataset.medpactGtm = "true"
    document.head.appendChild(script)
  }, [])

  return null
}
