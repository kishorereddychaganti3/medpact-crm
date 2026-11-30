export async function POST() {
  const response = Response.json({ success:true })
  response.headers.append("Set-Cookie", `medpact_session=; Path=/; Domain=.medpact.in; HttpOnly; SameSite=Lax; Max-Age=0${process.env.NODE_ENV === "production" ? "; Secure" : ""}`)
  return response
}
