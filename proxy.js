
import { NextResponse } from "next/server"

export function proxy(request) {
  const host = (request.headers.get("host") || "")
    .split(":")[0]
    .toLowerCase()

  const pathname = request.nextUrl.pathname

  // Allow static files and assets through unchanged
  if (pathname.includes(".")) {
    return NextResponse.next()
  }

  // Medpact Ask — independent patient discovery experience
  if (host === "ask.medpact.in") {
    if (pathname === "/ask" || pathname.startsWith("/ask/")) {
      return NextResponse.next()
    }

    return NextResponse.rewrite(
      new URL(`/ask${pathname === "/" ? "" : pathname}`, request.url)
    )
  }

  // Medical tourism website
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
  if (host === "www.medpact.in" || host === "medpact.in") {

    // New SEO pages: use their actual App Router paths
    if (
      pathname === "/doctor-jobs" ||
      pathname.startsWith("/doctor-jobs/") ||
      pathname === "/hospital-recruitment" ||
      pathname.startsWith("/hospital-recruitment/") ||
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
