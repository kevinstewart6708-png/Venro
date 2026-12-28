"use client";
import {authClient} from "@/lib/auth/client";
import {useRouter} from "next/navigation";
export default function AccountSignOut({className="cta"}:{className?:string}){
 const router=useRouter();
 async function signOut(){await authClient.signOut();router.push("/");router.refresh();}
 return <button type="button" onClick={signOut} className={className}>SIGN OUT ↗</button>;
}
