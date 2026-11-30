import Link from "next/link"
import {notFound} from "next/navigation"
import {getBlogSupabase} from "../../../lib/blog-server"
export const dynamic="force-dynamic"
async function loadArticle(slug){
 const {data,error}=await getBlogSupabase().from("blog_articles").select("*").eq("slug",slug).eq("status","published").maybeSingle()
 if(error)console.error("Blog article:",error)
 return data
}
export async function generateMetadata({params}){
 const {slug}=await params;const a=await loadArticle(slug)
 if(!a)return {title:"Article not found",robots:{index:false,follow:false}}
 const canonical="https://blog.medpact.in/"+a.slug
 return {title:a.seo_title||a.title,description:a.seo_description||a.excerpt,alternates:{canonical},openGraph:{type:"article",url:canonical,title:a.seo_title||a.title,description:a.seo_description||a.excerpt,images:a.featured_image?[a.featured_image]:[]},robots:{index:true,follow:true}}
}
export default async function BlogArticlePage({params}){
 const {slug}=await params;const a=await loadArticle(slug);if(!a)notFound()
 const schema={"@context":"https://schema.org","@type":"BlogPosting",headline:a.title,description:a.seo_description||a.excerpt,datePublished:a.published_at,dateModified:a.updated_at,author:{"@type":"Person","name":a.author},publisher:{"@type":"Organization","name":"Medpact","url":"https://www.medpact.in"},mainEntityOfPage:"https://blog.medpact.in/"+a.slug,...(a.featured_image?{image:[a.featured_image]}:{})}
 return <main style={{minHeight:"100vh",background:"#f6f9f8",color:"#18333a",fontFamily:"Arial,sans-serif"}}>
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/>
  <header style={{background:"#09232c",padding:"22px max(6%,calc((100% - 900px)/2))"}}><Link href="/" style={{color:"#fff",textDecoration:"none",fontSize:22,fontWeight:800}}>Medpact <span style={{color:"#79d7c2"}}>Blog</span></Link></header>
  <article style={{maxWidth:850,margin:"auto",padding:"56px 24px 90px"}}>
   <Link href="/" style={{color:"#087e72",textDecoration:"none"}}>← All articles</Link><p style={{marginTop:34,color:"#16816f",fontWeight:700,fontSize:13}}>{a.category}</p><h1 style={{fontSize:"clamp(36px,6vw,56px)",lineHeight:1.13,letterSpacing:-1.5}}>{a.title}</h1>
   {a.excerpt?<p style={{fontSize:20,lineHeight:1.7,color:"#607579"}}>{a.excerpt}</p>:null}<p style={{fontSize:13,color:"#829397"}}>By {a.author} · {new Date(a.published_at).toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"})}</p>
   {a.featured_image?<img src={a.featured_image} alt={a.title} style={{width:"100%",maxHeight:480,objectFit:"cover",borderRadius:14,margin:"28px 0"}}/>:null}
   <div style={{whiteSpace:"pre-wrap",fontSize:18,lineHeight:1.95,color:"#304b50",overflowWrap:"anywhere"}}>{a.content}</div>
   <p style={{marginTop:45,paddingTop:24,borderTop:"1px solid #dce8e3",fontSize:13,color:"#718588"}}>This article is for general information and awareness. It is not a substitute for professional medical advice, diagnosis or treatment.</p>
  </article>
 </main>
}
