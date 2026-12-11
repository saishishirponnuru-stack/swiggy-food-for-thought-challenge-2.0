import fs from 'node:fs';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { parse } from 'dotenv';
import pg from 'pg';
import { createClient } from '@supabase/supabase-js';
const env=parse(fs.readFileSync('.env'));
const baseline=JSON.parse(fs.readFileSync('.local/phase2-baseline.json','utf8'));
const hash=data=>crypto.createHash('sha256').update(data).digest('hex');
const sql=new pg.Client({connectionString:'postgresql://postgres:postgres@127.0.0.1:56322/postgres'});
await sql.connect();
const {rows:[counts]}=await sql.query(`select (select count(*) from auth.users)::int users,(select count(*) from public.orders)::int orders,(select count(*) from public.menu_items)::int menu_items,(select count(*) from public.stock_ledger)::int stock_ledger,(select count(*) from public.memberships)::int memberships,(select count(*) from supabase_migrations.schema_migrations)::int migrations`);
const {rows:[secret]}=await sql.query('select secret=$1 as matches from private.payment_secret where id',[env.DEMO_PAYMENT_SECRET]);
const {rows:expiryJobs}=await sql.query("select jobname,active from cron.job where jobname='campus-demo-expiry'");
await sql.end();
const accounts=[];
for(const name of ['student','student2','manager','kitchen','pickup','display','admin','operator']) {
 const client=createClient(env.SUPABASE_URL,env.SUPABASE_ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data,error}=await client.auth.signInWithPassword({email:name+'@campus.test',password:'CampusDemo!2026'});
 if(error) throw Error(`${name}: sign-in failed (${error.status})`);
 const verified=await client.auth.getUser();
 if(verified.error) throw Error(`${name}: server user verification failed`);
 const {data:membership,error:memberError}=await client.from('memberships').select('role,vendor_id').eq('user_id',data.user.id).single();
 if(memberError)throw Error(`${name}: membership read failed`);
 let realtimeStatus='not-checked';
 if(name==='student' || name==='kitchen') {
  await client.realtime.setAuth(data.session.access_token);
  const topic=name==='student'?'user:'+data.user.id:'vendor:'+membership.vendor_id;
  const channel=client.channel(topic,{config:{private:true}});
  realtimeStatus=await new Promise((resolve,reject)=>{
   const timeout=setTimeout(()=>reject(Error(`${name}: private Realtime subscription timed out`)),15000);
   channel.subscribe((status)=>{
    if(status==='SUBSCRIBED'){clearTimeout(timeout);resolve(status);}
    else if(status==='CHANNEL_ERROR' || status==='TIMED_OUT'){clearTimeout(timeout);reject(Error(`${name}: private Realtime ${status}`));}
   });
  });
  await client.removeAllChannels();
 }
 accounts.push({email:name+'@campus.test',role:membership.role,signIn:'pass',verifiedUser:'pass',realtime:realtimeStatus});
 const signedOut=await client.auth.signOut({scope:'local'});
 if(signedOut.error)throw Error(`${name}: test session cleanup failed`);
}
const anon=createClient(env.SUPABASE_URL,env.SUPABASE_ANON_KEY,{auth:{persistSession:false}});
const catalogue=await anon.from('menu_items').select('id,name,price,stock,active').eq('vendor_id','10000000-0000-4000-8000-000000000001').neq('category','QA');
if(catalogue.error || !catalogue.data.length)throw Error('Catalogue read failed');
const authHealth=await fetch(env.SUPABASE_URL+'/auth/v1/health');
const appHealth=await fetch('http://127.0.0.1:5173/api/health');
const home=await fetch('http://127.0.0.1:5173/');
const html=await home.text();
const containers=JSON.parse(execFileSync('docker',['inspect',...baseline.containers.map(c=>c.name)],{encoding:'utf8'})).map(c=>({name:c.Name.slice(1),id:c.Id,state:c.State.Status,health:c.State.Health?.Status??'not-configured',bindings:c.HostConfig.PortBindings,volumes:c.Mounts.map(m=>m.Name).filter(Boolean),networks:Object.keys(c.NetworkSettings.Networks)}));
const preserved={counts:JSON.stringify(counts)===JSON.stringify(baseline.counts),environment:hash(fs.readFileSync('.env'))===baseline.envHash,packageLock:hash(fs.readFileSync('package-lock.json'))===baseline.packageLockHash,supabaseConfig:hash(fs.readFileSync('supabase/config.jsonc'))===baseline.configHash,migrations:Object.entries(baseline.migrationFiles).every(([file,digest])=>hash(fs.readFileSync('supabase/migrations/'+file))===digest),containerIds:containers.every(c=>baseline.containers.find(b=>b.name===c.name)?.id===c.id),databaseVolume:containers.find(c=>c.name==='supabase_db_SwiggyCampus').volumes.includes('supabase_db_SwiggyCampus')};
const result={checkedAt:new Date().toISOString(),counts,preserved,paymentSigningSecretMatchesDatabase:secret?.matches===true,expiryJobs,accounts,catalogue:{rows:catalogue.data.length,active:catalogue.data.filter(i=>i.active).length},authHealthHttpStatus:authHealth.status,appHealth:{httpStatus:appHealth.status,body:await appHealth.json()},homepage:{httpStatus:home.status,serverRenderedCatalogue:html.includes('Masala dosa')},containers};
fs.writeFileSync('.local/phase2-services.json',JSON.stringify(result,null,2));
console.log(JSON.stringify(result,null,2));
if(Object.values(preserved).some(v=>!v) || !secret?.matches || home.status!==200 || !html.includes('Masala dosa'))process.exitCode=1;
