"use client";

import {useState, type FormEvent} from "react";
import Image from "next/image";
import Link from "next/link";
import {useSearchParams, useRouter} from "next/navigation";
import {authClient} from "@/lib/auth/client";

type AuthMode = "sign-in" | "sign-up";

export default function AccountAuth({initialMode}:{initialMode?:AuthMode}={}){
  const searchParams=useSearchParams();
  const router=useRouter();
  const [mode,setMode]=useState<AuthMode>(()=>initialMode??(searchParams.get("register")==="1"?"sign-up":"sign-in"));
  const [name,setName]=useState("");
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [showPassword,setShowPassword]=useState(false);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [success,setSuccess]=useState(false);

  function changeMode(next:AuthMode){
    setMode(next);
    setMessage("");
    setSuccess(false);
    setShowPassword(false);
  }

  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setSuccess(false);
    try{
      const result=mode==="sign-in"
        ?await authClient.signIn.email({email:email.trim(),password})
        :await authClient.signUp.email({email:email.trim(),password,name:name.trim()});
      if(result.error) throw new Error(result.error.message||"We couldn't complete that request. Please check your details and try again.");
      setSuccess(true);
      setMessage(mode==="sign-up"?"Your VÉNRO account is ready. Welcome in.":"Welcome back. Your account is ready.");
      const destination=searchParams.get("next");
      router.push(destination?.startsWith("/")&&!destination.startsWith("//")?destination:"/account");
      router.refresh();
    }catch(error){
      setMessage(error instanceof Error?error.message:"Something went wrong. Please try again.");
    }finally{
      setBusy(false);
    }
  }

  return <section className="account-auth" aria-labelledby="account-auth-title">
    <div className="account-auth-editorial">
      <Link href="/" className="account-auth-brand" aria-label="VÉNRO home">
        <Image src="/brand/venro-chrome.svg" alt="VÉNRO" width={190} height={44} priority/>
      </Link>
      <span className="account-auth-kicker">THE VÉNRO EXPERIENCE</span>
      <h1 className="account-auth-editorial-title">A more personal<br/><i>way to belong.</i></h1>
      <p>Keep your orders close, save the pieces you love and return to your own corner of VÉNRO.</p>
      <div className="account-auth-editorial-foot"><span>01 / PRIVATE CLIENT ACCESS</span><span>VÉNRO · EST. FOR THE INDIVIDUAL</span></div>
    </div>

    <div className="account-auth-panel">
      <div className="account-auth-heading">
        <span className="account-auth-kicker">{mode==="sign-in"?"WELCOME BACK":"A PLACE OF YOUR OWN"}</span>
        <h2 id="account-auth-title">{mode==="sign-in"?"Sign in.":"Join VÉNRO."}</h2>
        <p>{mode==="sign-in"?"Your wardrobe, orders and saved pieces are waiting.":"Create your account to keep your VÉNRO experience in one place."}</p>
      </div>

      <div className="account-auth-switch" role="tablist" aria-label="Account access">
        <button type="button" role="tab" aria-selected={mode==="sign-in"} className={mode==="sign-in"?"selected":""} onClick={()=>changeMode("sign-in")}>SIGN IN</button>
        <button type="button" role="tab" aria-selected={mode==="sign-up"} className={mode==="sign-up"?"selected":""} onClick={()=>changeMode("sign-up")}>CREATE ACCOUNT</button>
      </div>

      <form onSubmit={submit} className="account-auth-form">
        {mode==="sign-up"&&<label htmlFor="venro-name">FULL NAME
          <input id="venro-name" name="name" type="text" autoComplete="name" placeholder="Your first and last name" required value={name} onChange={event=>setName(event.target.value)}/>
        </label>}
        <label htmlFor="venro-email">EMAIL ADDRESS
          <input id="venro-email" name="email" type="email" inputMode="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="email" placeholder="you@example.com" required value={email} onChange={event=>setEmail(event.target.value)}/>
        </label>
        <label htmlFor="venro-password">PASSWORD
          <span className="account-auth-password">
            <input id="venro-password" name="password" type={showPassword?"text":"password"} autoComplete={mode==="sign-in"?"current-password":"new-password"} minLength={mode==="sign-up"?8:undefined} placeholder={mode==="sign-up"?"Create a password":"Enter your password"} required value={password} onChange={event=>setPassword(event.target.value)}/>
            <button type="button" className="account-auth-reveal" onClick={()=>setShowPassword(value=>!value)} aria-label={showPassword?"Hide password":"Show password"}>{showPassword?"HIDE":"SHOW"}</button>
          </span>
          {mode==="sign-up"&&<small className="account-auth-hint">Use at least 8 characters. You can use your password manager.</small>}
        </label>

        {message&&<p role={success?"status":"alert"} className={success?"account-auth-message is-success":"account-auth-message"}>{message}</p>}
        <button className="account-auth-submit" type="submit" disabled={busy}>{busy?<><span className="account-auth-spinner" aria-hidden="true"/>PLEASE WAIT</>:mode==="sign-in"?"SIGN IN TO YOUR ACCOUNT":"CREATE YOUR ACCOUNT"}<span aria-hidden="true">↗</span></button>
      </form>

      <p className="account-auth-note">Your account is secured by Neon Auth. VÉNRO never stores your password.</p>
      <div className="account-auth-switch-note">{mode==="sign-in"?<>New to VÉNRO? <button type="button" onClick={()=>changeMode("sign-up")}>Create an account</button></>:<>Already have an account? <button type="button" onClick={()=>changeMode("sign-in")}>Sign in</button></>}</div>
      <Link href="/shop" className="account-auth-back">← CONTINUE EXPLORING VÉNRO</Link>
    </div>
  </section>;
}
