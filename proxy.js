
import { NextResponse } from "next/server"
import { getRequestSession } from "./lib/outreach-server"

export function proxy(request) {
  const host = (request.headers.get("host") || "")
    .split(":")[0]
    .toLowerCase()

  const pathname = request.nextUrl.pathname

  // National Doctor Database contains internal professional intelligence.
  // Require the existing signed Medpact server session before rendering it.
  if (
    host === "dashboard.medpact.in" &&
    (pathname === "/national-doctors" || pathname.startsWith("/national-doctors/"))
  ) {
    const session = getRequestSession(request)
    if (!session) {
      return NextResponse.redirect(new URL("/login", request.url))
    }
  }

  // Recruitment Marketing is a private workspace for nagireddy only.
  // Use the signed server-side session; localStorage is not trusted for authorization.
  if (
    host === "dashboard.medpact.in" &&
    (pathname === "/recruitment-marketing" || pathname.startsWith("/recruitment-marketing/"))
  ) {
    const session = getRequestSession(request)
    if (!session) return NextResponse.redirect(new URL("/login", request.url))
    if (String(session.username || "").trim().toLowerCase() !== "nagireddy") {
      return NextResponse.redirect(new URL("/", request.url))
    }
  }

  // Monthly placement incentives contain internal fee and incentive details.
  // Require a valid Medpact server session and deny this page to Rani.
  if (
    host === "dashboard.medpact.in" &&
    pathname === "/monthly-incentives"
  ) {
    const session = getRequestSession(request)

    if (!session) {
      return NextResponse.redirect(new URL("/login", request.url))
    }

    if (session.username === "rani") {
      return NextResponse.redirect(new URL("/", request.url))
    }
  }

  // Medpact Ask — independent patient discovery experience.
  // Route its SEO endpoints to the Ask-specific metadata routes before the
  // generic static-file bypass, while leaving normal public assets untouched.
  if (host === "ask.medpact.in") {
    if (pathname === "/robots.txt" || pathname === "/sitemap.xml") {
      return NextResponse.rewrite(new URL(`/ask${pathname}`, request.url))
    }

    if (pathname === "/ask" || pathname.startsWith("/ask/")) {
      return NextResponse.next()
    }

    if (pathname.includes(".")) {
      return NextResponse.next()
    }

    return NextResponse.rewrite(
      new URL(`/ask${pathname === "/" ? "" : pathname}`, request.url)
    )
  }

  // Medpact Blog public site and publishing dashboard.
  if (host === "blog.medpact.in") {
    if (pathname === "/robots.txt") {
      return NextResponse.rewrite(new URL("/blog/robots.txt", request.url))
    }
    if (pathname === "/sitemap.xml") {
      return NextResponse.rewrite(new URL("/blog/sitemap.xml", request.url))
    }
    if (pathname === "/login" || pathname.startsWith("/api/") || pathname.startsWith("/blog/")) {
      return NextResponse.next()
    }
    if (pathname.includes(".")) {
      return NextResponse.next()
    }
    return NextResponse.rewrite(new URL(`/blog${pathname === "/" ? "" : pathname}`, request.url))
  }

  // Retired legacy PHP URLs on the public recruitment site.
  // These pages have no one-to-one replacement in the current application.
  // Return 410 Gone instead of redirecting them to an unrelated page.
  if (
    (host === "medpact.in" || host === "www.medpact.in") &&
    (pathname === "/doctor.php" || pathname === "/job-details.php")
  ) {
    return new Response("This legacy page is no longer available.", {
      status: 410,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Robots-Tag": "noindex, nofollow",
        "Cache-Control": "public, max-age=3600",
      },
    })
  }

  // Medical tourism crawl endpoints must be handled before the generic
  // static-file bypass because robots.txt and sitemap.xml contain dots.
  if (host === "care.medpact.in" && pathname === "/robots.txt") {
    return NextResponse.rewrite(new URL("/medicalneeds/robots", request.url))
  }

  if (host === "care.medpact.in" && pathname === "/sitemap.xml") {
    return NextResponse.rewrite(new URL("/medicalneeds/sitemap", request.url))
  }

  // Allow static files and assets through unchanged for other domains.
  if (pathname.includes(".")) {
    return NextResponse.next()
  }

  // Medical tourism website.
  if (host === "care.medpact.in") {

    if (
      pathname === "/medicalneeds" ||
      pathname.startsWith("/medicalneeds/")
    ) {
      return NextResponse.next()
    }

    if (pathname === "/") {
      return NextResponse.rewrite(
        new URL("/medicalneeds", request.url)
      )
    }

    return NextResponse.rewrite(
      new URL(`/medicalneeds${pathname}`, request.url)
    )
  }

  // Public doctor recruitment website
  if (host === "medpact.in") {
    const canonicalUrl = new URL(request.url)
    canonicalUrl.hostname = "www.medpact.in"
    return NextResponse.redirect(canonicalUrl, 308)
  }

  if (host === "www.medpact.in") {

    // New SEO pages: use their actual App Router paths
    if (
      pathname === "/doctor-jobs" ||
      pathname.startsWith("/doctor-jobs/") ||
      pathname === "/hospital-recruitment" ||
      pathname.startsWith("/hospital-recruitment/") ||
      pathname === "/privacy-policy" ||
      pathname === "/test-seo"
    ) {
      return NextResponse.next()
    }

    // Existing public recruitment routes
    return NextResponse.rewrite(
      new URL(`/recruitment${pathname}`, request.url)
    )
  }

  // Internal CRM dashboard
  if (host === "dashboard.medpact.in") {
    if (pathname === "/") {
      return NextResponse.rewrite(
        new URL("/dashboard", request.url)
      )
    }

    return NextResponse.next()
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/", "/((?!api|_next|favicon.ico).*)"],
}
