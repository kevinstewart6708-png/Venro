"use client";

import Link from "next/link";

export default function AdminError({error,reset}:{error:Error&{digest?:string};reset:()=>void}){
  return <main role="alert" style={{minHeight:"65vh",display:"grid",placeItems:"center",padding:"48px 22px",background:"var(--ink, #080909)",color:"var(--paper, #f0f0eb)"}}>
    <section style={{width:"min(560px,100%)",borderTop:"1px solid var(--line, rgba(240,240,235,.18))",paddingTop:28}}>
      <p style={{fontSize:10,letterSpacing:".22em",color:"var(--volt, #b9c1c7)"}}>VÉNRO / ADMIN SYSTEM</p>
      <h1 style={{fontFamily:'Georgia, "Times New Roman", serif',fontSize:"clamp(38px,6vw,58px)",fontWeight:400,margin:"14px 0"}}>This section paused.</h1>
      <p style={{color:"var(--muted, #929590)",fontSize:13,lineHeight:1.8,maxWidth:440}}>The requested admin data could not be loaded. Your store records have not been changed. Try again, or return to the control room.</p>
      {process.env.NODE_ENV==="development"&&<p style={{fontSize:11,color:"var(--volt, #b9c1c7)"}}>{error.message}</p>}
      <div style={{display:"flex",gap:12,flexWrap:"wrap",marginTop:26}}>
        <button onClick={reset} style={{padding:"14px 18px",border:"1px solid var(--volt, #b9c1c7)",background:"var(--volt, #b9c1c7)",color:"var(--ink, #080909)",fontWeight:800,letterSpacing:".1em",cursor:"pointer"}}>RETRY ↗</button>
        <Link href="/admin" style={{padding:"14px 18px",border:"1px solid var(--line, rgba(240,240,235,.18))",color:"var(--paper, #f0f0eb)",textDecoration:"none",fontSize:11,letterSpacing:".1em"}}>CONTROL ROOM</Link>
      </div>
    </section>
  </main>;
}