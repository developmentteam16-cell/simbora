import { readFileSync } from "node:fs";
import { randomBytes, scrypt as scryptCallback } from "node:crypto";
import { promisify } from "node:util";
import mysql from "mysql2/promise";
const scrypt=promisify(scryptCallback);
for(const line of readFileSync("backend/.env","utf8").split(/\r?\n/)){const m=line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);if(m&&process.env[m[1]]===undefined)process.env[m[1]]=m[2].replace(/^(\")(.*)\1$/, "$2").replace(/^'(.*)'$/, "$1");}
const name=String(process.env.ADMIN_NAME||"").trim(),email=String(process.env.ADMIN_EMAIL||"").trim().toLowerCase(),password=String(process.env.ADMIN_PASSWORD||"");
if(!name||!/^\S+@\S+\.\S+$/.test(email)||password.length<12){console.error("Set ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD (at least 12 characters) in this terminal, then run npm run admin:setup.");process.exit(1);}
const salt=randomBytes(16).toString("hex"),hash=Buffer.from(await scrypt(password,salt,64)).toString("hex"),passwordHash=`scrypt$${salt}$${hash}`;
const db=await mysql.createConnection({host:process.env.DB_HOST||"localhost",port:Number(process.env.DB_PORT||3306),database:process.env.DB_NAME||"varnikha_properties",user:process.env.DB_USER||"root",password:process.env.DB_PASSWORD||"",charset:"utf8mb4"});
try{await db.execute("INSERT INTO admins(name,email,password_hash,is_active) VALUES(?,?,?,1) ON DUPLICATE KEY UPDATE name=VALUES(name),password_hash=VALUES(password_hash),is_active=1",[name,email,passwordHash]);console.log(`Admin account ready for ${email}.`);}finally{await db.end();}
