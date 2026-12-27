import {randomBytes,scryptSync} from "node:crypto";
const password=process.env.ADMIN_PASSWORD;
if(!password||password.length<12){console.error("Set ADMIN_PASSWORD to a strong password of at least 12 characters, then run npm run admin:hash");process.exit(1);}
const salt=randomBytes(16).toString("hex");
const hash=scryptSync(password,salt,64).toString("hex");
console.log(`scrypt$${salt}$${hash}`);
