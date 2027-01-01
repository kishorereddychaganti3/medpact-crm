import { getBlogSupabase } from "../../../lib/blog-server"

export const dynamic = "force-dynamic"
export const revalidate = 0

const SITE_URL = "https://blog.medpact.in"

function xmlEscape(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&apos;",
  })[character])
}

function createSitemap(articles = []) {
  const urls = [
    { loc: SITE_URL + "/", lastmod: new Date().toISOString() },
    ...articles
      .filter((article) => article && article.slug)
      .map((article) => ({
        loc: SITE_URL + "/" + article.slug,
        lastmod: article.updated_at || article.published_at || new Date().toISOString(),
      })),
  ]

  const unique = [...new Map(urls.map((item) => [item.loc, item])).values()]
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    unique.map((item) => '  <url><loc>' + xmlEscape(item.loc) +
      '</loc><lastmod>' + new Date(item.lastmod).toISOString() +
      '</lastmod></url>').join("\n") +
    '\n</urlset>'

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=300",
    },
  })
}

export async function GET() {
  try {
    const { data, error } = await getBlogSupabase()
      .from("blog_articles")
      .select("slug,updated_at,published_at")
      .eq("status", "published")

    if (error) throw error
    return createSitemap(data || [])
  } catch (error) {
    console.error("Blog sitemap database fallback:", error)
    // Keep the sitemap fetchable even if the article database is temporarily unavailable.
    return createSitemap([])
  }
}
