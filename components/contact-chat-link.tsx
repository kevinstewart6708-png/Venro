"use client";
import {MessageCircle} from "lucide-react";

export default function ContactChatLink({label="CUSTOMER CARE",detail="Chat with us"}:{label?:string;detail?:string}){
 return <button type="button" className="contact-chat-link" onClick={()=>window.dispatchEvent(new Event("venro:open-support"))}>
  <small>{label}</small><strong>{detail} <MessageCircle size={16}/></strong>
 </button>;
}
