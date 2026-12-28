import {Suspense} from "react";
import SiteHeader from "@/components/site-header";
import AccountAuth from "@/components/account-auth";

export const dynamic = "force-dynamic";

export default function SignInPage() {
  return <>
    <div className="account-site-header"><SiteHeader /></div>
    <main className="shell account-page auth-route-page">
      <Suspense fallback={<div className="account-loading">PREPARING YOUR SPACE…</div>}>
        <AccountAuth initialMode="sign-in" />
      </Suspense>
    </main>
  </>;
}
