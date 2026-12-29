import Link from "next/link";
import {query} from "@/lib/db";
import AdminStoreSettings from "@/components/admin-store-settings";
export const dynamic="force-dynamic";
type Setting={value:{storeName?:string;supportEmail?:string;instagram?:string;currency?:string;returnsPolicy?:string;bankName?:string;accountName?:string;accountNumber?:string;paymentWindowMinutes?:number}};
export default async function Settings(){
 let rows:Setting[]=[];let bankRows:Setting[]=[];let failed=false;
 try{[rows,bankRows]=await Promise.all([query<Setting>("SELECT value FROM store_settings WHERE key='store_profile' LIMIT 1"),query<Setting>("SELECT value FROM store_settings WHERE key='bank_transfer' LIMIT 1")]);}catch{failed=true;}
 const v=rows[0]?.value??{};const bank=bankRows[0]?.value??{};
 const initial={storeName:v.storeName??"VÉNRO",supportEmail:v.supportEmail??"",instagram:v.instagram??"",currency:v.currency??"NGN",returnsPolicy:v.returnsPolicy??"",bankName:bank.bankName??"",accountName:bank.accountName??"",accountNumber:bank.accountNumber??"",paymentWindowMinutes:String(bank.paymentWindowMinutes??15)};
 return <main className="shell section"><Link href="/admin" className="eyebrow">← CONTROL ROOM</Link><h1 className="serif" style={{fontSize:72,fontWeight:400}}>Store settings.</h1><p className="muted">Manage the public store profile and customer-facing policy. Bank details are loaded only from saved settings; missing details stay blank rather than displaying an assumed account.</p>{failed?<div className="empty-catalogue" role="alert">Settings could not be loaded. Check the database connection and try again.</div>:<AdminStoreSettings initial={initial}/>}<h2 className="serif" style={{fontSize:34,fontWeight:400,marginTop:60}}>Private integrations.</h2><div className="admin-settings-list">{["DATABASE_URL","NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME","PAYSTACK_SECRET_KEY","NEXT_PUBLIC_SITE_URL","ADMIN_EMAIL","ADMIN_PASSWORD_HASH","ADMIN_SESSION_SECRET"].map(k=><article key={k}><span>{k}</span><strong>HOST ENVIRONMENT ONLY</strong></article>)}</div></main>
}
