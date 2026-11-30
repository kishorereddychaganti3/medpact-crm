import { getBlogSupabase, requireBlogEditor, cleanArticleInput } from "../../../../lib/blog-server"
export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export async function GET(request) {
  try {
    const admin = new URL(request.url).searchParams.get("admin") === "1"
    let editor = null
    if (admin) { const auth = requireBlogEditor(request); if (auth.error) return auth.error; editor = auth.username }
    const db = getBlogSupabase()
    let query = db.from("blog_articles").select("id,title,slug,excerpt,category,featured_image,seo_title,seo_description,status,author,created_at,updated_at,published_at")
    query = admin ? query.order("updated_at",{ascending:false}) : query.eq("status","published").order("published_at",{ascending:false})
    const {data,error}=await query
    if(error) throw error
    return Response.json({success:true,articles:data||[],editor})
  } catch(error) { console.error("Blog GET:",error); return Response.json({success:false,error:"Unable to load articles."},{status:500}) }
}
export async function POST(request) {
  const auth=requireBlogEditor(request); if(auth.error)return auth.error
  try {
    const cleaned=cleanArticleInput(await request.json())
    if(cleaned.error)return Response.json({success:false,error:cleaned.error},{status:400})
    const now=new Date().toISOString()
    const {data,error}=await getBlogSupabase().from("blog_articles").insert({...cleaned.article,author:auth.username,published_at:cleaned.article.status==="published"?now:null}).select().single()
    if(error){if(error.code==="23505")return Response.json({success:false,error:"That URL slug is already in use."},{status:409});throw error}
    return Response.json({success:true,article:data},{status:201})
  } catch(error){console.error("Blog POST:",error);return Response.json({success:false,error:"Unable to save article."},{status:500})}
}
