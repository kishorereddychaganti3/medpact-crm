import Link from "next/link"
import {notFound} from "next/navigation"
import {getBlogSupabase, BLOG_AUTHOR_DISPLAY_NAME} from "../../../lib/blog-server"
export const dynamic="force-dynamic"

async function loadArticle(slug){
 const {data,error}=await getBlogSupabase().from("blog_articles").select("*").eq("slug",slug).eq("status","published").maybeSingle()
 if(error)console.error("Blog article:",error)
 return data
}

function renderInline(value){
 const parts=String(value||"").split(/(https?:\/\/[^\s]+)/g)
 return parts.map((part,index)=>{
  if(!/^https?:\/\//i.test(part))return part
  try{
   const url=new URL(part)
   if(url.protocol!=="https:"&&url.protocol!=="http:")return part
   if(url.hostname==="medpact.in"||url.hostname.endsWith(".medpact.in")){
    return <Link key={index} href={url.pathname+url.search+url.hash} style={{color:"#087e72",textDecoration:"underline",overflowWrap:"anywhere"}}>{part}</Link>
   }
   return <a key={index} href={url.toString()} target="_blank" rel="noopener noreferrer" style={{color:"#087e72",textDecoration:"underline",overflowWrap:"anywhere"}}>{part}</a>
  }catch{return part}
 })
}

function renderArticleContent(content){
 const lines=String(content||"").split(/\r?\n/)
 const blocks=[]
 let list=[]
 const flushList=()=>{
  if(list.length){blocks.push(<ul key={"list-"+blocks.length} style={{paddingLeft:26,margin:"8px 0 22px",lineHeight:1.85}}>{list}</ul>);list=[]}
 }
 lines.forEach((line,index)=>{
  const value=line.trim()
  if(!value){flushList();return}
  const heading=value.match(/^##\s+(.+)$/)
  if(heading){flushList();blocks.push(<h2 key={"h-"+index} style={{fontSize:25,lineHeight:1.35,margin:"34px 0 12px",color:"#18333a"}}>{renderInline(heading[1])}</h2>);return}
  const bullet=value.match(/^(?:[-•]|\d+\.)\s+(.+)$/)
  if(bullet){list.push(<li key={"li-"+index} style={{paddingLeft:4,marginBottom:7}}>{renderInline(bullet[1])}</li>);return}
  flushList()
  blocks.push(<p key={"p-"+index} style={{margin:"0 0 18px"}}>{renderInline(value)}</p>)
 })
 flushList()
 return blocks
}

export async function generateMetadata({params}){
 const {slug}=await params;const a=await loadArticle(slug)
 if(!a)return {title:"Article not found",robots:{index:false,follow:false}}
 const canonical="https://blog.medpact.in/"+a.slug
 return {title:a.seo_title||a.title,description:a.seo_description||a.excerpt,alternates:{canonical},openGraph:{type:"article",url:canonical,title:a.seo_title||a.title,description:a.seo_description||a.excerpt,images:a.featured_image?[a.featured_image]:[]},robots:{index:true,follow:true}}
}
export default async function BlogArticlePage({params}){
 const {slug}=await params;const a=await loadArticle(slug);if(!a)notFound()
 const schema={"@context":"https://schema.org","@type":"BlogPosting",headline:a.title,description:a.seo_description||a.excerpt,datePublished:a.published_at,dateModified:a.updated_at,author:{"@type":"Person",name:BLOG_AUTHOR_DISPLAY_NAME},publisher:{"@type":"Organization",name:"Medpact Healthcare Private Limited",url:"https://www.medpact.in",logo:"https://www.medpact.in/medpact-recruitment-logo.png"},mainEntityOfPage:"https://blog.medpact.in/"+a.slug,...(a.featured_image?{image:[a.featured_image]}:{})}
 return <main style={{minHeight:"100vh",background:"#f6f9f8",color:"#18333a",fontFamily:"Arial,sans-serif"}}>
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/>
  <header style={{background:"#09232c",padding:"18px max(6%,calc((100% - 900px)/2))",display:"flex",alignItems:"center",justifyContent:"space-between",gap:16,flexWrap:"wrap"}}><Link href="/" aria-label="Medpact Blog home" style={{display:"inline-flex",alignItems:"center"}}><img src="/medpact-recruitment-logo.png" alt="Medpact Healthcare Private Limited" width="190" height="76" style={{display:"block",width:"clamp(150px,20vw,190px)",height:"auto",maxHeight:64,objectFit:"contain"}}/></Link><Link href="https://www.medpact.in" style={{color:"#c4e4dc",textDecoration:"none",fontSize:14}}>Medpact home ↗</Link></header>
  <article style={{maxWidth:850,margin:"auto",padding:"56px 24px 90px"}}>
   <Link href="/" style={{color:"#087e72",textDecoration:"none"}}>← All articles</Link><p style={{marginTop:34,color:"#16816f",fontWeight:700,fontSize:13}}>{a.category}</p><h1 style={{fontSize:"clamp(36px,6vw,56px)",lineHeight:1.13,letterSpacing:-1.5}}>{a.title}</h1>
   {a.excerpt?<p style={{fontSize:20,lineHeight:1.7,color:"#607579"}}>{a.excerpt}</p>:null}<p style={{fontSize:13,color:"#829397"}}>By {BLOG_AUTHOR_DISPLAY_NAME} · {new Date(a.published_at).toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"})}</p>
   {a.featured_image?<img src={a.featured_image} alt={a.title} style={{width:"100%",maxHeight:480,objectFit:"cover",borderRadius:14,margin:"28px 0"}}/>:null}
   <div style={{fontSize:18,lineHeight:1.95,color:"#304b50",overflowWrap:"anywhere"}}>{renderArticleContent(a.content)}</div>
   <p style={{marginTop:45,paddingTop:24,borderTop:"1px solid #dce8e3",fontSize:13,color:"#718588"}}>This article is for general information and awareness. It is not a substitute for professional medical advice, diagnosis or treatment.</p>
  </article>
  <footer style={{background:"#09232c",padding:"24px",display:"grid",justifyItems:"center",gap:10,color:"#a9c7c2",fontSize:12}}><img src="/medpact-recruitment-logo.png" alt="Medpact Healthcare Private Limited" width="160" height="64" style={{width:135,height:"auto",maxHeight:48,objectFit:"contain"}}/>© {new Date().getFullYear()} Medpact Healthcare Private Limited</footer>
 </main>
}
