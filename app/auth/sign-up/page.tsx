import {redirect} from "next/navigation";

export default async function SignUpRoute({searchParams}:{searchParams:Promise<{next?:string}>}){
  const {next}=await searchParams;
  const query=new URLSearchParams({register:"1"});
  if(next)query.set("next",next);
  redirect("/account?"+query.toString());
}
