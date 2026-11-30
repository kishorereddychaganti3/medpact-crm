import {getBlogSupabase} from "../../../lib/blog-server"
export const dynamic="force-dynamic"
export async function GET(){
 try{
  const {data,error}=await getBlogSupabase().from("blog_articles").select("slug,updated_at,published_at").eq("status","published")
  if(error)throw error
  const urls=[{loc:"https://blog.medpact.in/",lastmod:new Date().toISOString()},...(data||[]).map(a=>({loc:"https://blog.medpact.in/"+a.slug,lastmod:a.updated_at||a.published_at||new Date().toISOString()}))]
  const xml='<?xml version="1.0" encoding="UTF-8"?>'+'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>'<url><loc>'+u.loc.replace(/&/g,"&amp;")+'</loc><lastmod>'+new Date(u.lastmod).toISOString()+'</lastmod></url>').join("")+'</urlset>'
  return new Response(xml,{headers:{"Content-Type":"application/xml; charset=utf-8","Cache-Control":"public, max-age=1800"}})
 }catch(e){console.error("Blog sitemap:",e);return new Response("Sitemap temporarily unavailable",{status:503})}
}
