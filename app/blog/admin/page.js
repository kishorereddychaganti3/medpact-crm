"use client"
import {useEffect,useState} from "react"
import {useRouter} from "next/navigation"
const BLOG_AUTHOR_DISPLAY_NAME="Kishore Reddy Ch"
const blank={title:"",slug:"",excerpt:"",content:"",category:"Healthcare",featured_image:"",seo_title:"",seo_description:"",status:"draft"}
const input={width:"100%",padding:12,border:"1px solid #d5e1dd",borderRadius:8,fontSize:15,boxSizing:"border-box",background:"#fff",color:"#18333a"}
const label={display:"block",fontSize:13,fontWeight:700,color:"#36565a",margin:"15px 0 7px"}
const slugify=s=>s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")
export default function BlogAdmin(){
 const router=useRouter(),[items,setItems]=useState([]),[form,setForm]=useState(blank),[id,setId]=useState(null),[user,setUser]=useState(""),[busy,setBusy]=useState(true),[saving,setSaving]=useState(false),[msg,setMsg]=useState("")
 async function load(){
  setBusy(true)
  try{const r=await fetch("/api/blog/articles?admin=1",{cache:"no-store"}),d=await r.json();if(r.status===401){router.replace("/login");return}if(r.status===403){setMsg("This dashboard account is not authorized to publish on Medpact Blog.");setBusy(false);return}if(!r.ok)throw Error(d.error);setItems(d.articles||[]);setUser(d.editor||"")}
  catch(e){setMsg(e.message||"Unable to load articles")}setBusy(false)
 }
 useEffect(()=>{load()},[])
 function set(k,v){setForm(f=>({...f,[k]:v}))}
 function fresh(){setId(null);setForm(blank);setMsg("")}
 async function edit(articleId){
  const r=await fetch("/api/blog/articles/"+articleId,{cache:"no-store"}),d=await r.json()
  if(!r.ok){setMsg(d.error);return}setId(articleId);setForm({...blank,...d.article});setMsg("");window.scrollTo({top:0,behavior:"smooth"})
 }
 async function save(status){
  setSaving(true);setMsg("")
  const payload={...form,status,slug:form.slug||slugify(form.title)}
  try{const r=await fetch(id?"/api/blog/articles/"+id:"/api/blog/articles",{method:id?"PUT":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)}),d=await r.json()
   if(!r.ok)throw Error(d.error||"Save failed")
   setId(d.article.id);setForm({...blank,...d.article});setMsg(status==="published"?"Article published.":"Draft saved.");await load()
  }catch(e){setMsg(e.message)}setSaving(false)
 }
 async function remove(articleId){
  if(!confirm("Permanently delete this article?"))return
  const r=await fetch("/api/blog/articles/"+articleId,{method:"DELETE"}),d=await r.json()
  if(!r.ok){setMsg(d.error);return}if(id===articleId)fresh();setMsg("Article deleted.");load()
 }
 async function logout(){await fetch("/api/outreach/auth/logout",{method:"POST"});localStorage.removeItem("medpact_user");localStorage.removeItem("medpact_login_time");router.replace("/login")}
 return <main style={{minHeight:"100vh",background:"#f3f7f5",color:"#18333a",fontFamily:"Arial,sans-serif"}}>
  <header style={{background:"#09232c",color:"#fff",padding:"18px 5%",display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap"}}>
   <div><img src="/medpact-recruitment-logo.png" alt="Medpact Healthcare Private Limited" width="190" height="76" style={{display:"block",width:170,height:"auto",maxHeight:56,objectFit:"contain"}}/><div style={{fontSize:12,color:"#a9c7c2",marginTop:5}}>Blog publishing dashboard · {user||"Checking access…"}</div></div>
   <div style={{display:"flex",gap:12,alignItems:"center"}}><a href="/" target="_blank" style={{color:"#c4e4dc"}}>View blog ↗</a><button onClick={logout} style={{padding:"10px 14px",border:0,borderRadius:7,cursor:"pointer"}}>Log out</button></div>
  </header>
  <div style={{maxWidth:1250,margin:"auto",padding:"30px 20px 70px",display:"grid",gridTemplateColumns:"minmax(0,1.2fr) minmax(290px,.8fr)",gap:24,alignItems:"start"}}>
   <section style={{background:"#fff",padding:24,borderRadius:14,border:"1px solid #e0e9e5"}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12}}><h1 style={{fontSize:24,margin:0}}>{id?"Edit article":"Create article"}</h1><button onClick={fresh} style={{padding:"9px 13px",border:"1px solid #cbd9d4",borderRadius:7,background:"#fff",cursor:"pointer"}}>New article</button></div>
    <label style={label}>Article title *</label><input style={input} value={form.title} onChange={e=>{const title=e.target.value;setForm(f=>({...f,title,slug:id?f.slug:slugify(title),seo_title:f.seo_title||title}))}} placeholder="Enter article title"/>
    <label style={label}>URL slug *</label><input style={input} value={form.slug} onChange={e=>set("slug",slugify(e.target.value))} placeholder="article-url"/>
    <label style={label}>Short excerpt</label><textarea style={{...input,minHeight:75}} value={form.excerpt} onChange={e=>set("excerpt",e.target.value)} placeholder="Short summary for search and article listing"/>
    <label style={label}>Category</label><input style={input} value={form.category} onChange={e=>set("category",e.target.value)}/>
    <label style={label}>Featured image URL (HTTPS)</label><input style={input} value={form.featured_image||""} onChange={e=>set("featured_image",e.target.value)} placeholder="https://..."/>
    <label style={label}>Article content *</label><textarea style={{...input,minHeight:360,lineHeight:1.7}} value={form.content} onChange={e=>set("content",e.target.value)} placeholder="Write the article. Separate paragraphs with blank lines."/>
    <h3 style={{marginTop:28}}>SEO settings</h3>
    <label style={label}>SEO title</label><input style={input} value={form.seo_title||""} onChange={e=>set("seo_title",e.target.value)}/>
    <label style={label}>SEO description</label><textarea style={{...input,minHeight:75}} value={form.seo_description||""} onChange={e=>set("seo_description",e.target.value)}/>
    <div style={{display:"flex",gap:10,flexWrap:"wrap",marginTop:22}}>
     <button disabled={saving} onClick={()=>save("draft")} style={{padding:"12px 18px",borderRadius:8,border:"1px solid #b9cbc5",background:"#fff",fontWeight:700,cursor:"pointer"}}>{saving?"Saving…":"Save draft"}</button>
     <button disabled={saving} onClick={()=>save("published")} style={{padding:"12px 18px",borderRadius:8,border:0,background:"#0d655b",color:"#fff",fontWeight:700,cursor:"pointer"}}>{saving?"Saving…":"Publish article"}</button>
    </div>
    {msg?<p role="status" style={{padding:12,background:"#edf7f2",borderRadius:8,color:"#155d50",lineHeight:1.5}}>{msg}</p>:null}
   </section>
   <aside style={{background:"#fff",padding:22,borderRadius:14,border:"1px solid #e0e9e5"}}>
    <h2 style={{marginTop:0,fontSize:21}}>Articles</h2>
    {busy?<p>Loading…</p>:items.length===0?<p style={{color:"#718588"}}>No articles yet. Create your first article.</p>:items.map(a=><div key={a.id} style={{padding:"14px 0",borderBottom:"1px solid #e8efec"}}>
     <b style={{lineHeight:1.4}}>{a.title}</b><div style={{fontSize:12,color:"#718588",margin:"6px 0 10px"}}>{a.status.toUpperCase()} · {BLOG_AUTHOR_DISPLAY_NAME}</div>
     <div style={{display:"flex",gap:14,flexWrap:"wrap",fontSize:13}}><button onClick={()=>edit(a.id)} style={{border:0,background:"none",padding:0,color:"#087e72",fontWeight:700,cursor:"pointer"}}>Edit</button>{a.status==="published"?<a href={"/"+a.slug} target="_blank" style={{color:"#087e72"}}>View</a>:null}<button onClick={()=>remove(a.id)} style={{border:0,background:"none",padding:0,color:"#b42318",cursor:"pointer"}}>Delete</button></div>
    </div>)}
   </aside>
  </div>
  <style jsx>{`@media(max-width:850px){div[style*="grid-template-columns"]{grid-template-columns:1fr!important}}`}</style>
 </main>
}
