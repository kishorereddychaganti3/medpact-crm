
"use client"

import Link from "next/link"

const styles = {
  page: {
    minHeight: "100vh",
    background: "#fff",
    color: "#10233f",
    fontFamily: "Arial, Helvetica, sans-serif",
  },
  container: {
    width: "min(1160px, calc(100% - 40px))",
    margin: "0 auto",
  },
  button: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "13px 21px",
    borderRadius: "9px",
    background: "#087e8b",
    color: "#fff",
    textDecoration: "none",
    fontWeight: 700,
  },
}

const socialLinks = [
  {
    name: "Instagram",
    href: "https://www.instagram.com/medpact2026/",
    color: "#E1306C",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    name: "Facebook",
    href: "https://www.facebook.com/profile.php?id=100063756290281",
    color: "#1877F2",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true" width="19" height="19" fill="currentColor">
        <path d="M13.4 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.6 1.6-1.6h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.2v3.2H10V21h3.4Z" />
      </svg>
    ),
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/channel/UChHMO4idzjP55UUWJ7f0lwQ",
    color: "#FF0033",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20" fill="currentColor">
        <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z" />
      </svg>
    ),
  },
]

export default function RecruitmentHomePage({ vacancySection }) {
  return (
    <main style={styles.page}>
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          background: "rgba(255,255,255,0.96)",
          backdropFilter: "blur(14px)",
          borderBottom: "1px solid #e8edf3",
        }}
      >
        <div
          style={{
            ...styles.container,
            minHeight: 88,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 24,
            flexWrap: "wrap",
            paddingTop: 10,
            paddingBottom: 10,
            boxSizing: "border-box",
          }}
        >
          <Link
            href="/"
            aria-label="Medpact Doctors Network home"
            style={{
              display: "flex",
              alignItems: "center",
              flexShrink: 0,
              textDecoration: "none",
            }}
          >
            <img
              src="/medpact-recruitment-logo.png"
              alt="Medpact Healthcare Private Limited"
              style={{
                display: "block",
                width: "clamp(165px, 19vw, 225px)",
                maxWidth: "100%",
                height: "auto",
                maxHeight: 68,
                objectFit: "contain",
              }}
            />
          </Link>

          <nav
            aria-label="Main navigation"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "clamp(12px, 2vw, 26px)",
              flexWrap: "wrap",
              fontSize: 14,
              fontWeight: 600,
            }}
          >
            <Link href="/vacancies" style={{ color: "#34465e", textDecoration: "none" }}>
              Find Jobs
            </Link>
            <Link href="/register" style={{ color: "#34465e", textDecoration: "none" }}>
              Doctor Registration
            </Link>
            <Link href="/about" style={{ color: "#34465e", textDecoration: "none" }}>
              About
            </Link>
            <Link href="/contact" style={{ color: "#34465e", textDecoration: "none" }}>
              Contact
            </Link>
            <Link
              href="/register"
              style={{
                ...styles.button,
                padding: "12px 19px",
                borderRadius: 10,
                whiteSpace: "nowrap",
              }}
            >
              Join Medpact
            </Link>
          </nav>
        </div>
      </header>

      {/* HERO SECTION */}
      <section
        style={{
          background:
            "radial-gradient(circle at 85% 15%, #d9f5f0 0, transparent 35%), linear-gradient(120deg, #f5f9fd, #fff 70%)",
          padding: "78px 0",
        }}
      >
        <div
          style={{
            ...styles.container,
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))",
            alignItems: "center",
            gap: 48,
          }}
        >
          <div>
            <span
              style={{
                display: "inline-block",
                background: "#dff5f1",
                color: "#087e8b",
                borderRadius: 30,
                padding: "9px 14px",
                fontSize: 12,
                fontWeight: 800,
                letterSpacing: 1,
              }}
            >
              BUILT AROUND DOCTORS
            </span>
            <h1
              style={{
                fontSize: "clamp(40px, 5.5vw, 66px)",
                lineHeight: 1.08,
                letterSpacing: "-2.8px",
                margin: "25px 0 22px",
              }}
            >
              Your next career move starts with{" "}
              <span style={{ color: "#087e8b" }}>Medpact.</span>
            </h1>
            <p
              style={{
                fontSize: 18,
                lineHeight: 1.8,
                color: "#5d6c80",
                maxWidth: 570,
                marginBottom: 30,
              }}
            >
              Discover medical career opportunities across India.
              Explore roles that match your specialty, experience and
              professional ambitions.
            </p>
            <div style={{ display: "flex", gap: 13, flexWrap: "wrap" }}>
              <Link href="/vacancies" style={styles.button}>
                Explore Vacancies →
              </Link>
              <Link
                href="/register"
                style={{
                  ...styles.button,
                  background: "#fff",
                  color: "#10233f",
                  border: "1px solid #d8e1ea",
                }}
              >
                Register as a Doctor
              </Link>
            </div>
          </div>

          <div
            style={{
              background: "#102b46",
              borderRadius: 24,
              padding: 30,
              color: "#fff",
              boxShadow: "0 28px 65px rgba(16,43,70,0.17)",
            }}
          >
            <div
              style={{
                color: "#8ce0d4",
                fontSize: 12,
                fontWeight: 800,
                letterSpacing: 2,
              }}
            >
              YOUR MEDICAL CAREER
            </div>
            <h2 style={{ fontSize: 32, lineHeight: 1.25, margin: "18px 0 12px" }}>
              More opportunities.
              <br />
              More possibilities.
            </h2>
            <p style={{ color: "#c3d2e0", lineHeight: 1.7 }}>
              Find opportunities suited to your specialty and preferred
              location, and take the next step in your career.
            </p>
            {[
              "Explore medical opportunities",
              "Discover roles by location",
              "Take the next step in your career",
            ].map((text, index) => (
              <div
                key={text}
                style={{
                  display: "flex",
                  gap: 14,
                  padding: "17px 0",
                  borderTop: "1px solid rgba(255,255,255,0.13)",
                  fontSize: 14,
                }}
              >
                <span style={{ color: "#8ce0d4", fontWeight: 800 }}>
                  0{index + 1}
                </span>
                {text}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SERVER-RENDERED HOT VACANCIES */}
      {vacancySection}

      {/* MEDPACT ADVANTAGE */}
      <section style={{ background: "#f4f8fb", padding: "70px 0" }}>
        <div style={styles.container}>
          <div style={{ textAlign: "center", marginBottom: 38 }}>
            <p
              style={{
                color: "#087e8b",
                fontWeight: 800,
                letterSpacing: 2,
                fontSize: 12,
              }}
            >
              THE MEDPACT ADVANTAGE
            </p>
            <h2 style={{ fontSize: 34, margin: "12px 0" }}>
              Built for your next chapter
            </h2>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 18,
            }}
          >
            {[
              [
                "Relevant Opportunities",
                "Explore roles based on specialty, experience and location.",
              ],
              [
                "A Doctor-First Experience",
                "A straightforward way to discover opportunities and register your interest.",
              ],
              [
                "Career Connections",
                "Build your professional profile and take the next step in your medical career.",
              ],
            ].map(([title, description], index) => (
              <article
                key={title}
                style={{
                  padding: 27,
                  borderRadius: 15,
                  background: "#fff",
                  border: "1px solid #e5edf4",
                }}
              >
                <div style={{ color: "#087e8b", fontWeight: 800, fontSize: 13 }}>
                  0{index + 1}
                </div>
                <h3 style={{ fontSize: 19, margin: "18px 0 10px" }}>
                  {title}
                </h3>
                <p style={{ color: "#718096", lineHeight: 1.8, margin: 0 }}>
                  {description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* REGISTRATION CTA */}
      <section style={{ padding: "60px 0" }}>
        <div
          style={{
            ...styles.container,
            boxSizing: "border-box",
            background: "#087e8b",
            color: "#fff",
            padding: 38,
            borderRadius: 20,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 25,
            flexWrap: "wrap",
          }}
        >
          <div style={{ maxWidth: 620 }}>
            <h2 style={{ fontSize: 30, margin: "0 0 12px" }}>
              Ready for your next opportunity?
            </h2>
            <p style={{ color: "#e1f7f4", lineHeight: 1.7, margin: 0 }}>
              Register with Medpact and take the first step toward your next
              professional milestone.
            </p>
          </div>
          <Link
            href="/register"
            style={{
              ...styles.button,
              background: "#fff",
              color: "#102b46",
            }}
          >
            Register Now →
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer
        style={{
          borderTop: "1px solid #e8edf3",
          padding: "34px 0 28px",
          background: "#fbfdff",
        }}
      >
        <div style={styles.container}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              gap: 28,
              flexWrap: "wrap",
              paddingBottom: 26,
            }}
          >
            <div style={{ maxWidth: 360 }}>
              <strong style={{ color: "#102b46", fontSize: 18 }}>
                Medpact
              </strong>
              <p style={{ color: "#718096", fontSize: 13, lineHeight: 1.7, margin: "9px 0 0" }}>
                Healthcare recruitment and career connections for doctors
                and hospitals across India.
              </p>
            </div>

            <div>
              <h2
                style={{
                  color: "#102b46",
                  fontSize: 14,
                  margin: "0 0 13px",
                }}
              >
                Follow Medpact
              </h2>
              <nav
                aria-label="Medpact social media"
                style={{ display: "flex", gap: 10, flexWrap: "wrap" }}
              >
                {socialLinks.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Follow Medpact on ${social.name} (opens in a new tab)`}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 9,
                      minHeight: 42,
                      padding: "0 16px",
                      border: "1px solid #dce6ee",
                      borderRadius: 999,
                      color: "#17415b",
                      background: "#fff",
                      fontSize: 13,
                      fontWeight: 700,
                      textDecoration: "none",
                      boxShadow: "0 2px 6px rgba(16,43,70,0.04)",
                      transition: "transform 160ms ease, box-shadow 160ms ease",
                    }}
                  >
                    <span style={{ color: social.color, display: "inline-flex", alignItems: "center" }}>
                      {social.icon}
                    </span>
                    {social.name}
                  </a>
                ))}
              </nav>
            </div>
          </div>

          <div
            style={{
              borderTop: "1px solid #e8edf3",
              paddingTop: 20,
              display: "flex",
              justifyContent: "space-between",
              gap: 15,
              flexWrap: "wrap",
              color: "#718096",
              fontSize: 13,
            }}
          >
            <span>
              © {new Date().getFullYear()} Medpact. All rights reserved.
            </span>
            <nav aria-label="Footer navigation" style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
              <Link href="/vacancies" style={{ color: "inherit" }}>
                Vacancies
              </Link>
              <Link href="/register" style={{ color: "inherit" }}>
                Doctor Registration
              </Link>
              <Link href="/contact" style={{ color: "inherit" }}>
                Contact
              </Link>
              <Link href="/privacy-policy" style={{ color: "inherit" }}>
                Privacy Policy
              </Link>
            </nav>
          </div>
        </div>
      </footer>
    </main>
  )
}
