"use client";
import Link from "next/link";
type Props={basePath:string;page:number;totalPages:number};
export default function AdminPagination({basePath,page,totalPages}:Props){
 const pages=Array.from(new Set([1,2,3,page-1,page,page+1,totalPages].filter(n=>n>=1&&n<=totalPages))).sort((a,b)=>a-b);
 const href=(n:number)=>basePath+(basePath.includes("?")?"&":"?")+"page="+n;
 return <nav className="admin-pagination admin-pagination-numbered" aria-label="Pagination"><span>PAGE {page} OF {totalPages}</span><div className="admin-pagination-pages">{page>1&&<Link href={href(page-1)} aria-label="Previous page">←</Link>}{pages.map((n,i)=><span key={n} className="admin-pagination-slot">{i>0&&n-pages[i-1]>1&&<span className="admin-pagination-ellipsis" aria-hidden="true">…</span>}<Link href={href(n)} aria-current={n===page?"page":undefined} className={n===page?"is-current":""}>{n}</Link></span>)}{page<totalPages&&<Link href={href(page+1)} aria-label="Next page">→</Link>}</div></nav>;
}