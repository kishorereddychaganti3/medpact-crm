"use client"

import Link from "next/link"

const sectionStyle = {
  marginTop: 30,
}

const paragraphStyle = {
  color: "#526176",
  fontSize: 15,
  lineHeight: 1.85,
  margin: "10px 0",
}

const listStyle = {
  color: "#526176",
  fontSize: 15,
  lineHeight: 1.85,
  paddingLeft: 22,
  margin: "10px 0",
}

function Section({ title, children }) {
  return (
    <section style={sectionStyle}>
      <h2 style={{ color: "#102b46", fontSize: 21, lineHeight: 1.35, margin: "0 0 10px" }}>
        {title}
      </h2>
      {children}
    </section>
  )
}

export const metadata = {
  title: "Privacy Policy | Medpact",
  description:
    "Learn how Medpact Healthcare Private Limited collects, uses, shares and protects personal information through its website and recruitment services.",
  alternates: {
    canonical: "https://www.medpact.in/privacy-policy",
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function PrivacyPolicyPage() {
  return (
    <main style={{ minHeight: "100vh", background: "#f5f8fb", color: "#10233f", fontFamily: "Arial, Helvetica, sans-serif" }}>
      <header style={{ background: "#fff", borderBottom: "1px solid #e5edf4" }}>
        <div style={{ width: "min(1040px, calc(100% - 36px))", margin: "0 auto", minHeight: 76, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20 }}>
          <Link href="/" style={{ display: "inline-flex", alignItems: "center" }} aria-label="Medpact home">
            <img src="/medpact-recruitment-logo.png" alt="Medpact Healthcare Private Limited" style={{ width: 190, maxWidth: "55vw", height: "auto", objectFit: "contain" }} />
          </Link>
          <Link href="/" style={{ color: "#087e8b", fontWeight: 700, textDecoration: "none", fontSize: 14 }}>Back to website</Link>
        </div>
      </header>

      <div style={{ width: "min(900px, calc(100% - 36px))", margin: "42px auto 70px" }}>
        <div style={{ background: "#102b46", color: "#fff", padding: "38px clamp(22px, 5vw, 52px)", borderRadius: 18 }}>
          <div style={{ color: "#8ce0d4", fontSize: 12, fontWeight: 800, letterSpacing: 2 }}>MEDPACT HEALTHCARE PRIVATE LIMITED</div>
          <h1 style={{ fontSize: "clamp(32px, 5vw, 46px)", lineHeight: 1.15, margin: "13px 0 12px" }}>Privacy Policy</h1>
          <p style={{ color: "#d5e1eb", fontSize: 15, lineHeight: 1.7, margin: 0 }}>How we handle personal information when you visit our website or use our healthcare recruitment services.</p>
          <p style={{ color: "#a9c0d2", fontSize: 13, margin: "18px 0 0" }}>Effective date: 24 December 2026 · Last updated: 24 December 2026</p>
        </div>

        <article style={{ background: "#fff", border: "1px solid #e5edf4", borderRadius: 18, padding: "clamp(22px, 5vw, 48px)", marginTop: 20 }}>
          <p style={paragraphStyle}>
            Medpact Healthcare Private Limited ("Medpact", "we", "us" or "our") respects your privacy. This Privacy Policy explains how we collect, use, disclose and protect personal information through <a href="https://www.medpact.in" style={{ color: "#087e8b" }}>www.medpact.in</a> and our healthcare recruitment activities.
          </p>
          <p style={paragraphStyle}>
            This policy applies to doctors and other job applicants, hospitals and healthcare organisations, business contacts, website visitors and people who contact us. It should be read together with any specific notice or consent request shown when you submit information for a particular service.
          </p>

          <Section title="1. Information we may collect">
            <p style={paragraphStyle}>Depending on how you interact with Medpact, we may collect the following categories of information:</p>
            <ul style={listStyle}>
              <li><strong>Identity and contact details:</strong> name, email address, telephone number, city, state and other contact details you provide.</li>
              <li><strong>Professional and recruitment information:</strong> medical qualifications, registration details, specialty, experience, employment history, current or preferred location, availability, resume/CV and information relevant to a role or recruitment request.</li>
              <li><strong>Hospital and business information:</strong> organisation name, work contact details, hiring requirements, role descriptions and communications with our team.</li>
              <li><strong>Application and communication records:</strong> information you submit through registration or enquiry forms, documents you share, and records of our communications and recruitment interactions.</li>
              <li><strong>Technical and usage information:</strong> IP address, browser and device information, pages visited, referral source, approximate location derived from technical information, and website interaction or cookie data where enabled.</li>
              <li><strong>Public professional information:</strong> professional details made publicly available by you or by professional institutions, where relevant to recruitment and handled for a legitimate recruitment purpose.</li>
            </ul>
            <p style={paragraphStyle}>Please do not submit patient medical records, payment-card details, passwords or other information that is not requested for the recruitment or enquiry purpose.</p>
          </Section>

          <Section title="2. How we use information">
            <p style={paragraphStyle}>We may use information to:</p>
            <ul style={listStyle}>
              <li>create and maintain doctor or professional profiles and respond to registration requests;</li>
              <li>understand hospital hiring requirements and identify potentially suitable candidates;</li>
              <li>share relevant professional profiles with a prospective employer or hospital for a specific recruitment opportunity, where appropriate and subject to applicable permissions or consent;</li>
              <li>communicate about vacancies, interviews, applications, shortlisting and recruitment progress;</li>
              <li>respond to enquiries, provide requested services and maintain business records;</li>
              <li>operate, secure, troubleshoot and improve our website and services;</li>
              <li>prevent fraud, misuse or security incidents and comply with legal obligations; and</li>
              <li>send service-related updates. We will provide a way to opt out of non-essential promotional communications where required.</li>
            </ul>
          </Section>

          <Section title="3. When we share information">
            <p style={paragraphStyle}>We do not sell personal information. We may disclose relevant information:</p>
            <ul style={listStyle}>
              <li>to hospitals or healthcare organisations considering you for a role, where the information is relevant to that recruitment opportunity and sharing is appropriate;</li>
              <li>to service providers that support website hosting, database infrastructure, communications, analytics, security and business operations, subject to appropriate safeguards;</li>
              <li>to professional advisers, auditors or insurers where reasonably necessary;</li>
              <li>where required by law, court order, regulator or lawful government request; or</li>
              <li>in connection with a business reorganisation or transfer, subject to applicable legal requirements.</li>
            </ul>
            <p style={paragraphStyle}>We aim to share only information relevant to the stated purpose. A recipient's subsequent use of information may also be governed by its own privacy notice and applicable law.</p>
          </Section>

          <Section title="4. Social media and third-party services">
            <p style={paragraphStyle}>Our website may link to services such as Instagram, Facebook, LinkedIn and YouTube. If you visit or interact with those services, their own privacy policies and terms apply. We do not control how those platforms collect or use information.</p>
            <p style={paragraphStyle}>If you choose to interact with Medpact through a third-party platform or authorize a connected service in the future, that platform may share information with us according to the permissions and settings you approve. You can manage those permissions through the relevant platform.</p>
          </Section>

          <Section title="5. Cookies and similar technologies">
            <p style={paragraphStyle}>Our website and technology providers may use cookies, tags or similar technologies to support essential website functions, understand website usage, maintain security and improve performance. You can control cookies through your browser settings. Blocking some cookies may affect website functionality.</p>
          </Section>

          <Section title="6. Data storage, security and retention">
            <p style={paragraphStyle}>We use service providers and technical systems to operate our website and recruitment workflows. We take reasonable administrative and technical steps intended to protect information against unauthorised access, loss, misuse or alteration. No method of internet transmission or electronic storage is completely secure, and we cannot guarantee absolute security.</p>
            <p style={paragraphStyle}>We retain personal information for as long as reasonably necessary for the recruitment, enquiry or business purpose for which it was collected, to maintain appropriate records, resolve disputes, enforce agreements or meet legal requirements. Retention periods may vary depending on the type of information and the circumstances. Information that is no longer required will be deleted, anonymised or otherwise handled in accordance with applicable requirements.</p>
          </Section>

          <Section title="7. Your choices and privacy requests">
            <p style={paragraphStyle}>You may contact us to request access to, correction of or deletion of personal information you have provided, to withdraw a permission where processing is based on that permission, or to raise a concern about how your information is handled. Some information may need to be retained where required by law or for legitimate record-keeping purposes. We may need to verify your identity before acting on a request.</p>
            <p style={paragraphStyle}>To make a request, email <a href="mailto:info@medpact.in" style={{ color: "#087e8b" }}>info@medpact.in</a> with the subject "Privacy Request". You may also contact us by phone at <a href="tel:+919542667667" style={{ color: "#087e8b" }}>+91 95426 67667</a>.</p>
          </Section>

          <Section title="8. Children's information">
            <p style={paragraphStyle}>Our recruitment services are intended for adults and professional users. We do not knowingly invite children to submit professional recruitment information. If you believe a child has provided personal information to us, please contact us so that we can review the matter.</p>
          </Section>

          <Section title="9. Links to other websites">
            <p style={paragraphStyle}>Our website may contain links to third-party websites. We are not responsible for the privacy, security or content practices of those websites. Please review their privacy notices before providing information to them.</p>
          </Section>

          <Section title="10. Changes to this policy">
            <p style={paragraphStyle}>We may update this Privacy Policy as our services, technology or legal requirements change. The revised version will be published on this page with an updated "Last updated" date. Please review this page periodically.</p>
          </Section>

          <Section title="11. Contact Medpact">
            <p style={paragraphStyle}>For questions, concerns or requests relating to this Privacy Policy or personal information, contact:</p>
            <div style={{ background: "#f3f8fa", border: "1px solid #e0edf0", borderRadius: 12, padding: 20, marginTop: 14 }}>
              <strong style={{ display: "block", color: "#102b46", fontSize: 17 }}>Medpact Healthcare Private Limited</strong>
              <p style={{ ...paragraphStyle, marginBottom: 4 }}>Email: <a href="mailto:info@medpact.in" style={{ color: "#087e8b" }}>info@medpact.in</a></p>
              <p style={{ ...paragraphStyle, margin: "4px 0" }}>Phone / WhatsApp: <a href="tel:+919542667667" style={{ color: "#087e8b" }}>+91 95426 67667</a></p>
              <p style={{ ...paragraphStyle, marginTop: 4 }}>Website: <a href="https://www.medpact.in" style={{ color: "#087e8b" }}>www.medpact.in</a></p>
            </div>
          </Section>

          <p style={{ ...paragraphStyle, borderTop: "1px solid #e8edf3", paddingTop: 20, marginTop: 32, fontSize: 13 }}>
            This policy is intended to explain Medpact's current website and recruitment information practices in plain language. It is not a substitute for legal advice. We will review and update it as our services and applicable legal requirements evolve.
          </p>
        </article>

        <div style={{ textAlign: "center", color: "#718096", fontSize: 13, marginTop: 22 }}>
          © {new Date().getFullYear()} Medpact Healthcare Private Limited. All rights reserved.
        </div>
      </div>
    </main>
  )
}
