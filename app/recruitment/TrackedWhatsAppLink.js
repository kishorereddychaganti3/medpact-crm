"use client"

import { trackMedpactEvent } from "../../lib/medpact-tracking"

export default function TrackedWhatsAppLink({ href, specialty, city }) {
  return (
    <a
      href={href}
      onClick={() =>
        trackMedpactEvent("doctor_vacancy_whatsapp_click", {
          vacancy_specialty: specialty || "unspecified",
          vacancy_city: city || "unspecified",
        })
      }
      target="_blank"
      rel="noopener noreferrer"
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        padding: "10px 14px",
        borderRadius: 8,
        background: "#16834a",
        color: "#fff",
        textDecoration: "none",
        fontSize: 13,
        fontWeight: 700,
      }}
    >
      <span aria-hidden="true">●</span>
      Enquire on WhatsApp →
    </a>
  )
}
