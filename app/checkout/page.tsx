import SiteHeader from "@/components/site-header";
import CheckoutPageClient from "@/components/checkout-page-client";
import {auth} from "@/lib/auth/server";
import {redirect} from "next/navigation";
export const dynamic="force-dynamic";
export default async function CheckoutPage(){
 const {data,error}=await auth.getSession();
 if(error||!data?.user?.email)redirect("/auth/sign-in?next=/checkout");
 return <><SiteHeader/><CheckoutPageClient signedInEmail={data.user.email}/></>;
}
