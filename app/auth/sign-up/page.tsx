import {Suspense} from "react";
import AccountAuth from "@/components/account-auth";

export const dynamic = "force-dynamic";

export default function SignUpPage() {
  return <main className="shell account-page auth-route-page">
    <Suspense fallback={<div className="account-loading">PREPARING YOUR SPACE…</div>}>
      <AccountAuth initialMode="sign-up" />
    </Suspense>
  </main>;
}
