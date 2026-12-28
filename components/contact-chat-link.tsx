"use client";
import {MessageCircle,ArrowUpRight} from "lucide-react";
export default function ContactChatLink({label="START A CONVERSATION",detail="Open VÉNRO Concierge"}:{label?:string;detail?:string}){
 return <button type="button" className="contact-chat-link" onClick={()=>window.dispatchEvent(new Event("venro:open-support"))}>
  <small>{label}</small><strong>{detail} <MessageCircle size={16}/></strong><span>Private client care · Replies in your support chat <ArrowUpRight size={14}/></span>
 </button>;
}
