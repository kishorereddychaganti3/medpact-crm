/**
 * Returns a WhatsApp enquiry URL when a public WhatsApp number is configured.
 * Set NEXT_PUBLIC_MEDPACT_WHATSAPP_NUMBER in Vercel to digits only,
 * including the country code (for example, 919876543210).
 * Falls back to the existing /contact page until a number is configured.
 */
export function getHospitalEnquiryLink() {
  const number = String(process.env.NEXT_PUBLIC_MEDPACT_WHATSAPP_NUMBER || "").replace(/\D/g, "")

  if (!number) {
    return {
      href: "/contact",
      label: "Contact Medpact",
      isWhatsApp: false,
    }
  }

  const message = "Hello Medpact, I am interested in learning more about your doctor vacancy platform for hospitals."

  return {
    href: `https://wa.me/${number}?text=${encodeURIComponent(message)}`,
    label: "Enquire on WhatsApp",
    isWhatsApp: true,
  }
}
