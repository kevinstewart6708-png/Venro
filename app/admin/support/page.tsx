import Link from "next/link";
import AdminSupportInbox from "@/components/admin-support-inbox";
export const dynamic="force-dynamic";
export default function Support(){return <main className="shell section"><Link href="/admin" className="eyebrow">← CONTROL ROOM</Link><AdminSupportInbox/></main>}
