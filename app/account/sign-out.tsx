"use client";
import {authClient} from "@/lib/auth/client";
import {useRouter} from "next/navigation";
export default function AccountSignOut(){const router=useRouter();async function signOut(){await authClient.signOut();router.push("/");router.refresh();}return <button onClick={signOut} className="cta">SIGN OUT ↗</button>}
