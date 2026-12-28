"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
export default function AdminManualPaymentReview({orderId,provider,status,proofUrl}:{orderId:string;provider:string;status:string;proofUrl:string|null}){
 const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");const router=useRouter();
 if(provider!=="bank_transfer"||status!=="pending")return null;
 async function review(next:"successful"|"failed"){
  const prompt=next==="successful"?"Confirm the money is visible in the VÉNRO bank account. A receipt image alone is not proof of settlement.":"Mark this transfer as not received or unverifiable?";
  if(!window.confirm(prompt))return;
  setBusy(true);setMessage("");
  try{const r=await fetch("/api/admin/orders/"+orderId+"/payment",{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify({status:next})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Unable to update payment.");setMessage(next==="successful"?"Transfer verified. Order confirmed.":"Transfer marked as unverified.");router.refresh();}catch(e){setMessage(e instanceof Error?e.message:"Unable to update payment.");}finally{setBusy(false);}
 }
 return <section className="admin-manual-review"><div className="eyebrow">MANUAL TRANSFER / REVIEW REQUIRED</div><p>Check the VÉNRO bank statement and match the amount and reference. An uploaded screenshot is supporting evidence only; verify the actual credit before approval.</p>{proofUrl?<a href={proofUrl} target="_blank" rel="noreferrer" className="admin-proof-link"><img src={proofUrl} alt="Customer bank transfer receipt"/>OPEN FULL RECEIPT ↗</a>:<p className="muted">No receipt has been uploaded yet.</p>}<div><button type="button" disabled={busy} onClick={()=>void review("successful")}>{busy?"PLEASE WAIT…":"CONFIRM TRANSFER RECEIVED"}</button><button type="button" disabled={busy} onClick={()=>void review("failed")}>MARK NOT RECEIVED</button></div>{message&&<small role="status">{message}</small>}</section>;
}
