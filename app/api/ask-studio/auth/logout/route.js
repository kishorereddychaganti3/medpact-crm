import { sameOriginRequest, studioCookieOptions } from "../../../../../lib/ask-content-studio-auth"
export async function POST(request) {
  if (!sameOriginRequest(request)) return Response.json({ success: false, error: "Request origin could not be verified." }, { status: 403 })
  const cookie = studioCookieOptions()
  const response = Response.json({ success: true })
  response.headers.append("Set-Cookie", `${cookie.name}=; HttpOnly; Path=/; SameSite=Strict; Max-Age=0${process.env.NODE_ENV === "production" ? "; Secure" : ""}`)
  return response
}
