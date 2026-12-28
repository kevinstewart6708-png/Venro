import webpush from "web-push";
import {query} from "@/lib/db";

type StoredSubscription={id:string;endpoint:string;p256dh:string;auth:string};
type PushMessage={title:string;body:string;url?:string;tag?:string};

function configured(){
 const publicKey=process.env.VAPID_PUBLIC_KEY;
 const privateKey=process.env.VAPID_PRIVATE_KEY;
 if(!publicKey||!privateKey)return false;
 webpush.setVapidDetails(process.env.VAPID_SUBJECT||"mailto:notifications@venro.onrender.com",publicKey,privateKey);
 return true;
}

export async function sendCustomerPush(email:string,message:PushMessage){
 if(!configured())return {sent:0,skipped:true};
 const subscriptions=await query<StoredSubscription>(
  "SELECT id,endpoint,p256dh,auth FROM customer_push_subscriptions WHERE lower(email)=lower($1)",
  [email.trim().toLowerCase()]
 );
 let sent=0;
 await Promise.all(subscriptions.map(async subscription=>{
  try{
   await webpush.sendNotification(
    {endpoint:subscription.endpoint,keys:{p256dh:subscription.p256dh,auth:subscription.auth}},
    JSON.stringify({title:message.title,body:message.body,url:message.url||"/account",tag:message.tag||"venro-update"}),
    {TTL:60*60*24}
   );
   sent++;
  }catch(error){
   const status=(error as {statusCode?:number})?.statusCode;
   if(status===404||status===410){
    await query("DELETE FROM customer_push_subscriptions WHERE id=$1",[subscription.id]);
   }
  }
 }));
 return {sent,skipped:false};
}
