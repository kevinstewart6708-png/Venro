import {isAdmin} from "@/lib/auth";
import {redirect} from "next/navigation";
export default async function AdminLayout({children}:{children:React.ReactNode}){if(!await isAdmin())redirect("/admin-login");return <>{children}</>;}