"use client";

import {useState} from "react";

export default function CustomerReviewForm({orderId,productId,productName}:{orderId:string;productId:string;productName:string}){
 const [rating,setRating]=useState(5);
 const [title,setTitle]=useState("");
 const [body,setBody]=useState("");
 const [busy,setBusy]=useState(false);
 const [submitted,setSubmitted]=useState(false);
 const [message,setMessage]=useState("");
 async function submit(event:React.FormEvent){
  event.preventDefault();
  setBusy(true);setMessage("");
  try{
   const response=await fetch("/api/reviews",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({orderId,productId,rating,title,body})});
   const data=await response.json();
   if(!response.ok)throw new Error(data.error||"Unable to submit review.");
   setSubmitted(true);setMessage(data.message||"Your review has been sent for moderation.");
  }catch(error){setMessage(error instanceof Error?error.message:"Unable to submit review.");}
  finally{setBusy(false);}
 }
 if(submitted)return <div className="customer-review-success" role="status"><span>VÉNRO / THANK YOU</span><strong>Review received.</strong><p>{message}</p></div>;
 return <form className="customer-review-form" onSubmit={submit}>
  <div className="eyebrow">VERIFIED PURCHASE / SHARE YOUR EXPERIENCE</div>
  <h3>{productName}</h3>
  <label className="customer-review-rating"><span>YOUR RATING</span><div role="group" aria-label="Choose a rating">{[1,2,3,4,5].map(value=><button type="button" key={value} onClick={()=>setRating(value)} aria-label={value+" stars"} aria-pressed={rating===value}>{value<=rating?"★":"☆"}</button>)}</div></label>
  <label>REVIEW TITLE<input maxLength={100} value={title} onChange={event=>setTitle(event.target.value)} placeholder="A few words about the piece"/></label>
  <label>YOUR REVIEW<textarea minLength={20} maxLength={1500} required value={body} onChange={event=>setBody(event.target.value)} placeholder="How did it fit? How did it feel? What stood out?"/></label>
  <div className="customer-review-foot"><span>{body.length}/1,500</span><span>Reviews are moderated before publication.</span></div>
  {message&&<p role="alert" className="customer-review-message">{message}</p>}
  <button className="cta" disabled={busy||body.trim().length<20}>{busy?"SENDING…":"SUBMIT REVIEW ↗"}</button>
 </form>;
}
