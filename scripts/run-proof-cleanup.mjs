const base=(process.env.VENRO_SITE_URL||"https://venro.onrender.com").replace(/\/$/,"");
const secret=process.env.CLEANUP_CRON_SECRET;
if(!secret){console.error("CLEANUP_CRON_SECRET is required");process.exit(1);}
const response=await fetch(base+"/api/internal/cleanup-payment-proofs",{method:"POST",headers:{Authorization:"Bearer "+secret}});
const body=await response.text();
console.log("Payment-proof cleanup:",response.status,body);
if(!response.ok)process.exit(1);
