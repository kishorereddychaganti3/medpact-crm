export const metadata = {
 metadataBase:new URL("https://blog.medpact.in"),
 title:{default:"Medpact Blog | Healthcare Insights and Updates",template:"%s | Medpact Blog"},
 description:"Healthcare insights, medical awareness articles and updates from Medpact.",
 alternates:{canonical:"/"},
 openGraph:{type:"website",siteName:"Medpact Blog",title:"Medpact Blog | Healthcare Insights and Updates",description:"Healthcare insights, medical awareness articles and updates from Medpact.",url:"https://blog.medpact.in"},
 robots:{index:true,follow:true}
}
export default function BlogLayout({children}){return <>{children}</>}
