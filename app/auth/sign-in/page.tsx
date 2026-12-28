import {redirect} from "next/navigation";

export default async function SignInRoute({searchParams}:{searchParams:Promise<{next?:string}>}){
  const {next}=await searchParams;
  const query=new URLSearchParams();
  if(next)query.set("next",next);
  const encoded=query.toString();
  redirect(encoded?"/account?"+encoded:"/account");
}
