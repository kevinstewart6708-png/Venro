import {createHmac,scryptSync,timingSafeEqual} from "node:crypto";
import {cookies} from "next/headers";
import {query} from "@/lib/db";
const COOKIE="venro_admin_session";
const ttl=8*60*60*1000;
function secret(){const value=process.env.ADMIN_SESSION_SECRET;if(!value||value.length<32)throw new Error("ADMIN_SESSION_SECRET must contain at least 32 characters");return value;}
function sign(payload:string){return createHmac("sha256",secret()).update(payload).digest("base64url");}
export function verifyPassword(password:string,encoded:string){const [scheme,salt,hash]=encoded.split("$");if(scheme!=="scrypt"||!salt||!hash)return false;try{const expected=Buffer.from(hash,"hex");const actual=scryptSync(password,salt,expected.length);return expected.length===actual.length&&timingSafeEqual(expected,actual);}catch{return false;}}
export function createSession(email:string){const payload=Buffer.from(JSON.stringify({email,exp:Date.now()+ttl})).toString("base64url");return payload+"."+sign(payload);}
export function verifySession(token:string|undefined){if(!token)return null;const [payload,signature]=token.split(".");if(!payload||!signature)return null;try{const a=Buffer.from(sign(payload));const b=Buffer.from(signature);if(a.length!==b.length||!timingSafeEqual(a,b))return null;const data=JSON.parse(Buffer.from(payload,"base64url").toString()) as {email:string;exp:number};return data.exp>Date.now()&&typeof data.email==="string"?data.email:null;}catch{return null;}}
export async function isAdmin(){const jar=await cookies();const email=verifySession(jar.get(COOKIE)?.value);if(!email)return false;try{const rows=await query<{id:string}>(`SELECT id FROM public.store_admin_users WHERE email=$1 AND is_active=true LIMIT 1`,[email]);return rows.length>0;}catch{return false;}}
export const sessionCookieName=COOKIE;
