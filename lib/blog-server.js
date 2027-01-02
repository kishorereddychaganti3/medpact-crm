import "server-only"
import { createClient } from "@supabase/supabase-js"
import { getRequestSession, jsonError } from "./outreach-server"
export const BLOG_EDITORS = ["uday", "nagireddy"]
export const BLOG_AUTHOR_DISPLAY_NAME = "Kishore Reddy Ch"
export function getBlogSupabase() {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY")
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
}
export function requireBlogEditor(request) {
  const session = getRequestSession(request)
  if (!session) return { error: jsonError("Please sign in with your Medpact dashboard account.", 401) }
  if (!BLOG_EDITORS.includes(String(session.username).toLowerCase())) return { error: jsonError("You are not authorized to manage Medpact Blog.", 403) }
  return { username: String(session.username).toLowerCase() }
}
export function cleanArticleInput(body = {}) {
  const title = String(body.title || "").trim().slice(0,180)
  const slug = String(body.slug || "").trim().toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,180)
  const excerpt = String(body.excerpt || "").trim().slice(0,500)
  const content = String(body.content || "").trim().slice(0,150000)
  const category = String(body.category || "Healthcare").trim().slice(0,80)
  const featured_image = String(body.featured_image || "").trim().slice(0,1000)
  const seo_title = String(body.seo_title || title).trim().slice(0,180)
  const seo_description = String(body.seo_description || excerpt).trim().slice(0,300)
  const status = body.status === "published" ? "published" : "draft"
  if (!title || !slug || !content) return { error: "Title, URL slug and article content are required." }
  if (featured_image && !/^https:\/\//i.test(featured_image)) return { error: "Featured image must use an HTTPS URL." }
  return { article: { title, slug, excerpt, content, category, featured_image: featured_image || null, seo_title, seo_description, status } }
}
