"use client";

import Link from "next/link";

export default function AdminError({reset}:{error:Error&{digest?:string};reset:()=>void}){
  return <main role="alert" style={{minHeight:"65vh",display:"grid",placeItems:"center",padding:"48px 22px",background:"#090b09",color:"#f0f0eb"}}>
    <section style={{width:"min(560px,100%)",borderTop:"1px solid #4a5546",paddingTop:28}}>
      <p style={{fontSize:10,letterSpacing:".22em",color:"#c7ff36"}}>VÉNRO / ADMIN SYSTEM</p>
      <h1 style={{fontFamily:"var(--font-display)",fontSize:"clamp(38px,6vw,58px)",fontWeight:400,margin:"14px 0"}}>This section paused.</h1>
      <p style={{color:"#aeb3aa",fontSize:13,lineHeight:1.8,maxWidth:440}}>The requested admin data could not be loaded. Your store records have not been changed. Try again, or return to the control room.</p>
      {process.env.NODE_ENV==="development"&&<p style={{fontSize:11,color:"#ffad70"}}>{error.message}</p>}
      <div style={{display:"flex",gap:12,flexWrap:"wrap",marginTop:26}}>
        <button onClick={reset} style={{padding:"14px 18px",border:0,background:"#c7ff36",color:"#090b09",fontWeight:800,letterSpacing:".1em",cursor:"pointer"}}>RETRY ↗</button>
        <Link href="/admin" style={{padding:"14px 18px",border:"1px solid #424a40",color:"#f0f0eb",textDecoration:"none",fontSize:11,letterSpacing:".1em"}}>CONTROL ROOM</Link>
      </div>
    </section>
  </main>;
}