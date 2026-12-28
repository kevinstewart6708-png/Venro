import {redirect} from "next/navigation";

export default async function SignInRoute({searchParams}:{searchParams:Promise<{next?:string}>}){
  const {next}=await searchParams;
  const query=new URLSearchParams();
  if(next)query.set("next",next);
  redirect(query.size?"/account?"+query.toString():"/account");
}
