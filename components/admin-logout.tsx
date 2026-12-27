"use client";
export default function AdminLogout(){async function logout(){await fetch("/api/admin/session",{method:"DELETE"});window.location.href="/admin-login";}return <button onClick={logout} style={{background:"transparent",border:"1px solid #4a5149",color:"#f0f0eb",padding:"10px 14px",fontSize:10,letterSpacing:".14em",cursor:"pointer"}}>SIGN OUT ↗</button>}
