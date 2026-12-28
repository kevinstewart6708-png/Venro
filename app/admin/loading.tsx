export default function AdminLoading(){
  return <main aria-busy="true" aria-label="Loading admin section" style={{minHeight:"65vh",padding:"clamp(28px,5vw,64px)",background:"#090b09",color:"#f0f0eb"}}>
    <div style={{width:54,height:2,background:"#c7ff36",marginBottom:28}}/>
    <p style={{fontSize:10,letterSpacing:".2em",color:"#929590"}}>VÉNRO / CONTROL ROOM</p>
    <div style={{fontFamily:"var(--font-display)",fontSize:"clamp(34px,5vw,54px)",fontWeight:400,marginTop:12}}>Loading store data…</div>
    <div style={{height:1,background:"#303630",marginTop:34,maxWidth:720}}/>
  </main>;
}