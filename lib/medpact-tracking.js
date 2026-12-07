/**
 * Pushes non-personal conversion events to Google Tag Manager.
 * Never pass names, phone numbers, email addresses, or other personal data.
 */
export function trackMedpactEvent(event, parameters = {}) {
  if (typeof window === "undefined" || !event) return

  window.dataLayer = window.dataLayer || []
  window.dataLayer.push({
    event,
    ...parameters,
  })
}
