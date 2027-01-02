import Link from "next/link"
import { getBlogSupabase, BLOG_AUTHOR_DISPLAY_NAME } from "../../lib/blog-server"

export const dynamic = "force-dynamic"

export const metadata = {
  title: "Healthcare Insights, Medical Awareness & Doctor Recruitment",
  description: "Read practical healthcare insights, medical awareness articles and doctor recruitment guidance from Medpact Healthcare Private Limited, India.",
  alternates: { canonical: "https://blog.medpact.in/" },
  openGraph: {
    type: "website",
    url: "https://blog.medpact.in/",
    siteName: "Medpact Blog",
    title: "Healthcare Insights & Medical Awareness | Medpact Blog",
    description: "Healthcare insights, medical awareness and doctor recruitment guidance from Medpact.",
  },
}
export default async function BlogHome(){
 let articles=[]
 try{const {data,error}=await getBlogSupabase().from("blog_articles").select("id,title,slug,excerpt,category,featured_image,author,published_at").eq("status","published").order("published_at",{ascending:false});if(error)throw error;articles=data||[]}catch(e){console.error("Blog homepage:",e)}
 return <main style={{minHeight:"100vh",background:"#f6f9f8",color:"#18333a",fontFamily:"Arial,sans-serif"}}>
  <header style={{background:"#09232c",color:"#fff",padding:"18px max(6%,calc((100% - 1120px)/2))",display:"flex",justifyContent:"space-between",alignItems:"center",gap:20,flexWrap:"wrap"}}>
   <Link href="/" aria-label="Medpact Blog home" style={{display:"inline-flex",alignItems:"center"}}><img src="/medpact-recruitment-logo.png" alt="Medpact Healthcare Private Limited" width="210" height="84" style={{display:"block",width:"clamp(155px,20vw,210px)",height:"auto",maxHeight:70,objectFit:"contain"}}/></Link><Link href="https://www.medpact.in" style={{color:"#b9d8d2",textDecoration:"none"}}>Medpact home ↗</Link>
  </header>
  <section style={{background:"linear-gradient(130deg,#0b303a,#14545a)",color:"#fff",padding:"76px 24px"}}>
   <div style={{maxWidth:1050,margin:"auto"}}><p style={{color:"#8de0cb",letterSpacing:2,fontSize:12,fontWeight:700}}>MEDPACT HEALTHCARE</p><h1 style={{fontSize:"clamp(38px,6vw,64px)",lineHeight:1.08,maxWidth:780,margin:"18px 0"}}>Healthcare knowledge for better-informed decisions.</h1><p style={{fontSize:18,lineHeight:1.8,color:"#c2dcd7",maxWidth:700}}>Explore healthcare insights, medical awareness and updates. Read, learn and take your next step with greater clarity.</p></div>
  </section>
  <section style={{maxWidth:1120,margin:"auto",padding:"48px 24px 80px"}}><h2 style={{fontSize:28}}>Latest articles</h2>
   {articles.length===0?<p style={{color:"#61777a",padding:"35px 0"}}>Our articles are being prepared. Please check back soon.</p>:<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(270px,1fr))",gap:24,marginTop:24}}>
    {articles.map(a=><article key={a.id} style={{background:"#fff",border:"1px solid #e1eae5",borderRadius:14,overflow:"hidden"}}>
     {a.featured_image?<img src={a.featured_image} alt="" style={{width:"100%",height:190,objectFit:"cover"}}/>:<div style={{height:8,background:"linear-gradient(90deg,#0d5554,#7bd9c3)"}}/>}
     <div style={{padding:22}}><p style={{fontSize:12,color:"#16816f",fontWeight:700}}>{a.category}</p><h3 style={{fontSize:21,lineHeight:1.35}}><Link href={"/"+a.slug} style={{color:"#18333a",textDecoration:"none"}}>{a.title}</Link></h3><p style={{color:"#607579",lineHeight:1.7}}>{a.excerpt}</p><p style={{fontSize:12,color:"#829397"}}>{BLOG_AUTHOR_DISPLAY_NAME} · {a.published_at ? new Date(a.published_at).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}) : ""}</p><Link href={"/"+a.slug} style={{color:"#087e72",fontWeight:700,textDecoration:"none"}}>Read article →</Link></div>
    </article>)}
   </div>}
  </section><footer style={{background:"#09232c",color:"#a9c7c2",padding:28,textAlign:"center",fontSize:13,display:"grid",justifyItems:"center",gap:12}}><img src="/medpact-recruitment-logo.png" alt="Medpact Healthcare Private Limited" width="170" height="68" style={{width:150,height:"auto",maxHeight:55,objectFit:"contain"}}/>© {new Date().getFullYear()} Medpact Healthcare Private Limited. Healthcare information for general awareness.</footer>
 </main>
}
