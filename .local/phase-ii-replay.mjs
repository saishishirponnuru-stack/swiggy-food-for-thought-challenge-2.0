import pg from 'pg';import fs from 'node:fs';import {randomUUID}from 'node:crypto';
const db=new pg.Client({connectionString:'postgresql://postgres:postgres@127.0.0.1:56322/postgres'});await db.connect();
const {rows:[user]}=await db.query("select id from auth.users where email='student@campus.test'");
const lines=[{item_id:'20000000-0000-4000-8000-000000000001',quantity:1,price:4500}];const results=[];
for(const base of ['2026-12-03T08:21:00+05:30','2026-12-03T09:01:00+05:30','2026-12-03T10:00:00+05:30']){
 await db.query('begin');await db.query("select set_config('request.jwt.claim.sub',$1,true)",[user.id]);await db.query('update private.demo_clock set base=$1,started=clock_timestamp() where id',[base]);
 const record={base};
 try{const {rows:[row]}=await db.query("select private.dispatch('offers',$1::jsonb) as offers",[JSON.stringify({lines})]);record.offers=row.offers;}catch(e){record.error=e.message;}
 await db.query('savepoint direct');
 try{const slot=base.slice(0,10)+'T09:10:00+05:30';const {rows:[row]}=await db.query("select private.dispatch('reserve',$1::jsonb) as result",[JSON.stringify({lines,slot,idempotency:randomUUID()})]);record.direct=!!row.result.id;}catch(e){await db.query('rollback to direct');record.directError=e.message;}
 await db.query('rollback');results.push(record);
}
await db.end();fs.writeFileSync('.local/phase-ii-replay.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
