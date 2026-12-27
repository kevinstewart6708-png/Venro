import {Pool,PoolClient} from "pg";
declare global { var venroPool: Pool | undefined; }
export function getPool(){if(!process.env.DATABASE_URL) return null; if(!global.venroPool) global.venroPool=new Pool({connectionString:process.env.DATABASE_URL,ssl:process.env.NODE_ENV==="production"?{rejectUnauthorized:false}:undefined,max:5,idleTimeoutMillis:10000,connectionTimeoutMillis:5000});return global.venroPool;}
export async function query<T=Record<string,unknown>>(sql:string,values:unknown[]=[]):Promise<T[]>{const pool=getPool();if(!pool)return [];const client=await pool.connect();try{const result=await client.query(sql,values);return result.rows as T[];}finally{client.release();}}
export async function withTransaction<T>(work:(client:PoolClient)=>Promise<T>):Promise<T>{const pool=getPool();if(!pool)throw new Error("DATABASE_URL is not configured");const client=await pool.connect();try{await client.query("BEGIN");const result=await work(client);await client.query("COMMIT");return result;}catch(error){await client.query("ROLLBACK");throw error;}finally{client.release();}}
export function databaseConfigured(){return Boolean(process.env.DATABASE_URL);}
