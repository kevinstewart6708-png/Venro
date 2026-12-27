import {createNeonAuth} from "@neon/auth/next/server";
type NeonAuthInstance=ReturnType<typeof createNeonAuth>;
let instance:NeonAuthInstance|undefined;
export function getNeonAuth(){if(!instance){const baseUrl=process.env.NEON_AUTH_BASE_URL;const secret=process.env.NEON_AUTH_COOKIE_SECRET;if(!baseUrl||!secret)throw new Error("Neon Auth is not configured. Set NEON_AUTH_BASE_URL and NEON_AUTH_COOKIE_SECRET in the server environment.");instance=createNeonAuth({baseUrl,cookies:{secret}});}return instance;}
export const auth=new Proxy({} as NeonAuthInstance,{get(_target,property){const current=getNeonAuth();const value=Reflect.get(current,property,current);return typeof value==="function"?value.bind(current):value;}});
