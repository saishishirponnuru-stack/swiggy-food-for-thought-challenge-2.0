import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import pg from 'pg';
const dump=execFileSync('docker',['exec','supabase_db_SwiggyCampus','pg_dump','-U','postgres','-d','postgres','-Fc'],{maxBuffer:128*1024*1024,stdio:['ignore','pipe','pipe']});
fs.writeFileSync('.local/phase-ii-before.dump',dump);
const db=new pg.Client({connectionString:'postgresql://postgres:postgres@127.0.0.1:56322/postgres'});await db.connect();
const {rows}=await db.query("select private.demo_now() business_time,(select row_to_json(v) from public.vendors v where id='10000000-0000-4000-8000-000000000001') vendor,(select count(*) from public.orders) orders,(select count(*) from auth.users) accounts");
fs.writeFileSync('.local/phase-ii-baseline.json',JSON.stringify(rows[0],null,2));
await db.end();console.log(JSON.stringify({localRecoveryCheckpoint:true,businessTime:rows[0].business_time,orders:rows[0].orders,accounts:rows[0].accounts,vendor:rows[0].vendor}));
