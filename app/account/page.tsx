import SiteHeader from "@/components/site-header";
import {Suspense} from "react";
import {auth} from "@/lib/auth/server";
import {query} from "@/lib/db";
import AccountAuth from "@/components/account-auth";
import MembershipCard from "@/components/membership-card";
import AccountDashboard from "@/components/account-dashboard";
export const dynamic="force-dynamic";
type Order={id:string;order_number:string;status:string;currency:string;total_minor:string;created_at:string;payment_status:string};
async function AccountDetails(){
 const {data,error}=await auth.getSession();
 if(error||!data?.user?.email)return <AccountAuth/>;
 const email=data.user.email;
 const [orders,profiles]=await Promise.all([
  query<Order>(`SELECT o.id,o.order_number,o.status,o.currency::text,o.total_minor::text,o.created_at,COALESCE((SELECT status FROM order_payments WHERE order_id=o.id ORDER BY created_at DESC LIMIT 1),'pending') payment_status FROM store_orders o WHERE lower(o.email)=lower($1) ORDER BY o.created_at DESC LIMIT 50`,[email]),
  query<{first_name:string|null;last_name:string|null;phone:string|null;avatar_url:string|null}>(`SELECT first_name,last_name,phone,avatar_url FROM customer_profiles WHERE lower(email)=lower($1) LIMIT 1`,[email])
 ]);
 const profile=profiles[0];const profileName=[profile?.first_name,profile?.last_name].filter(Boolean).join(" ");
 return <><AccountDashboard name={profileName||data.user.name||"VÉNRO member"} email={email} phone={profile?.phone??""} avatarUrl={profile?.avatar_url??null} orders={orders}/><section className="account-membership-wrap"><MembershipCard/></section></>;
}
export default function Account(){return <main className="shell account-page"><SiteHeader contained={false}/><Suspense fallback={<div className="account-loading">PREPARING YOUR SPACE…</div>}><AccountDetails/></Suspense></main>}
