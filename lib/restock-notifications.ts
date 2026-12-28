import {query} from "@/lib/db";
type RestockInput={variantId:string;productName:string;productSlug:string;variantLabel:string};
type Alert={id:string;email:string;unsubscribe_token:string;attempt_count:number};
function escapeHtml(value:string){return value.replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]??char));}
export async function sendBackInStockAlerts(input:RestockInput){
  const apiKey=process.env.RESEND_API_KEY;const from=process.env.RESTOCK_FROM_EMAIL;
  if(!apiKey||!from)return {configured:false,sent:0,failed:0};
  const alerts=await query<Alert>(
    `WITH claim AS (
       SELECT id FROM back_in_stock_alerts WHERE variant_id=$1
        AND (status='pending' OR (status='sending' AND updated_at<now()-interval '10 minutes'))
       ORDER BY created_at ASC LIMIT 100 FOR UPDATE SKIP LOCKED
     )
     UPDATE back_in_stock_alerts a SET status='sending',attempt_count=a.attempt_count+1,last_error=NULL,updated_at=now()
     FROM claim WHERE a.id=claim.id RETURNING a.id,a.email,a.unsubscribe_token,a.attempt_count`,
    [input.variantId]
  );
  let sent=0;let failed=0;
  const siteUrl=(process.env.NEXT_PUBLIC_SITE_URL||"https://venro.onrender.com").replace(/\/$/,"");
  const productUrl=siteUrl+"/product/"+encodeURIComponent(input.productSlug);
  for(const alert of alerts){
    const unsubscribeUrl=siteUrl+"/api/restock-alerts/unsubscribe?token="+encodeURIComponent(alert.unsubscribe_token);
    const name=escapeHtml(input.productName);const option=escapeHtml(input.variantLabel);
    try{
      const response=await fetch("https://api.resend.com/emails",{
        method:"POST",
        headers:{"Authorization":"Bearer "+apiKey,"Content-Type":"application/json","Idempotency-Key":"venro-restock-"+alert.id},
        body:JSON.stringify({
          from,to:[alert.email],subject:"Back in stock: "+input.productName,
          text:"The option you asked about is available again: "+input.productName+" ("+input.variantLabel+"). View it: "+productUrl+"\n\nStop these alerts: "+unsubscribeUrl,
          html:"<div style='max-width:560px;margin:0 auto;padding:36px 24px;font-family:Arial,Helvetica,sans-serif;color:#171a18'><p style='font-size:12px;letter-spacing:.08em'>VÉNRO</p><h1 style='font-size:30px;line-height:1.15'>It’s back.</h1><p>"+name+" is available again"+(option?" in "+option:"")+".</p><p><a href='"+productUrl+"' style='display:inline-block;padding:13px 18px;background:#171a18;color:#fff;text-decoration:none'>View product</a></p><p style='font-size:12px;color:#687068'>You received this because you requested a restock alert. <a href='"+unsubscribeUrl+"'>Unsubscribe</a>.</p></div>"
        })
      });
      const result=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(typeof result.message==="string"?result.message:"Resend rejected the email.");
      await query("UPDATE back_in_stock_alerts SET status='sent',sent_at=now(),resend_email_id=$2,last_error=NULL,updated_at=now() WHERE id=$1",[alert.id,typeof result.id==="string"?result.id:null]);
      sent++;
    }catch(error){
      const message=(error instanceof Error?error.message:"Email delivery failed.").slice(0,900);
      await query("UPDATE back_in_stock_alerts SET status='failed',last_error=$2,updated_at=now() WHERE id=$1",[alert.id,message]);
      failed++;
    }
  }
  return {configured:true,sent,failed};
}
