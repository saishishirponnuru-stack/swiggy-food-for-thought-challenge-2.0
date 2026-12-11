import fs from 'node:fs';import pg from 'pg';import {createClient} from '@supabase/supabase-js';import {parse} from 'dotenv';import {execFileSync} from 'node:child_process';import assert from 'node:assert/strict';
const env=parse(fs.readFileSync('.env'));const result={at:new Date(),accounts:[]};
assert.equal(env.SUPABASE_URL,'http://127.0.0.1:56321');
for(const name of ['student','student2','manager','kitchen','pickup','display','admin','operator','walkthrough']){
 const c=createClient(env.SUPABASE_URL,env.SUPABASE_ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
 const login=await c.auth.signInWithPassword({email:name+'@campus.test',password:name==='walkthrough'?env.LOCAL_STUDENT_DEMO_PASSWORD:'CampusDemo!2026'});
 if(login.error)throw login.error;const user=await c.auth.getUser();assert.equal(user.data.user.id,login.data.user.id);
 const {data,error}=await c.from('memberships').select('role,vendor_id').eq('user_id',user.data.user.id).single();if(error)throw error;
 let realtime=null;if(name==='student'||name==='kitchen'){
 await c.realtime.setAuth(login.data.session.access_token);const chan=c.channel(name==='student'?'user:'+user.data.user.id:'vendor:'+data.vendor_id,{config:{private:true}});
 await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('subscription timeout')),12000);chan.subscribe(status=>{if(status==='SUBSCRIBED'){clearTimeout(timer);realtime=status;resolve();}});});await c.removeAllChannels();}
 result.accounts.push({account:name+'@campus.test',role:data.role,auth:true,realtime});await c.auth.signOut({scope:'local'});
}
const db=new pg.Client({connectionString:'postgresql://postgres:postgres@127.0.0.1:56322/postgres'});await db.connect();result.snapshot=(await db.query("select private.demo_now() business_now,(select frozen from private.demo_clock) frozen,(select counter_name from public.vendors where id='10000000-0000-4000-8000-000000000001') counter,(select count(*) from supabase_migrations.schema_migrations) migrations,(select count(*) from public.menu_items where vendor_id='10000000-0000-4000-8000-000000000001' and active and not internal_fixture) active_foods,(select count(*) from public.audit_events where detail->>'reason'='Owner-requested Phase III restoration of the campus pickup label') counter_restore_audits")).rows[0];await db.end();
result.containers=execFileSync('docker',['ps','--filter','name=SwiggyCampus','--format','{{.Names}} | {{.Status}} | {{.Ports}}'],{encoding:'utf8'}).trim().split(/\r?\n/);
result.health=await(await fetch('http://127.0.0.1:5173/api/health')).json();result.homepage=(await fetch('http://127.0.0.1:5173/')).status;assert.equal(result.health.status,'ok');assert.equal(result.snapshot.counter,'Counter A');assert.equal(result.snapshot.frozen,true);assert.equal(result.homepage,200);
fs.writeFileSync('docs/qa/phase-iii/services.json',JSON.stringify(result,null,2));console.log('Verified nine account sign-ins, actual role memberships, student and kitchen realtime, database, gateway and production routes.');
