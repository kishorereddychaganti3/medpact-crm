import { getBlogSupabase, requireBlogEditor, cleanArticleInput } from "../../../../../lib/blog-server"
export const runtime="nodejs"
export const dynamic="force-dynamic"
export async function GET(request,context){
 const auth=requireBlogEditor(request);if(auth.error)return auth.error
 try{const {id}=await context.params;const {data,error}=await getBlogSupabase().from("blog_articles").select("*").eq("id",id).single();if(error||!data)return Response.json({success:false,error:"Article not found."},{status:404});return Response.json({success:true,article:data})}
 catch(error){console.error("Blog article GET:",error);return Response.json({success:false,error:"Unable to load article."},{status:500})}
}
export async function PUT(request,context){
 const auth=requireBlogEditor(request);if(auth.error)return auth.error
 try{
  const {id}=await context.params;const cleaned=cleanArticleInput(await request.json());if(cleaned.error)return Response.json({success:false,error:cleaned.error},{status:400})
  const db=getBlogSupabase();const {data:old,error:findError}=await db.from("blog_articles").select("published_at").eq("id",id).single()
  if(findError||!old)return Response.json({success:false,error:"Article not found."},{status:404})
  const published_at=cleaned.article.status==="published"?(old.published_at||new Date().toISOString()):null
  const {data,error}=await db.from("blog_articles").update({...cleaned.article,published_at,updated_at:new Date().toISOString()}).eq("id",id).select().single()
  if(error){if(error.code==="23505")return Response.json({success:false,error:"That URL slug is already in use."},{status:409});throw error}
  return Response.json({success:true,article:data})
 }catch(error){console.error("Blog PUT:",error);return Response.json({success:false,error:"Unable to update article."},{status:500})}
}
export async function DELETE(request,context){
 const auth=requireBlogEditor(request);if(auth.error)return auth.error
 try{const {id}=await context.params;const {error}=await getBlogSupabase().from("blog_articles").delete().eq("id",id);if(error)throw error;return Response.json({success:true})}
 catch(error){console.error("Blog DELETE:",error);return Response.json({success:false,error:"Unable to delete article."},{status:500})}
}
