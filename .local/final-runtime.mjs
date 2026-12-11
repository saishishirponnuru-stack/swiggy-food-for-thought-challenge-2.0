import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {parse} from 'dotenv';
import {createClient} from '@supabase/supabase-js';
import pg from 'pg';
const env=parse(fs.readFileSync('.env'));
if(env.SUPABASE_URL!=='http://127.0.0.1:56321'||env.DEMO_MODE!=='true')throw Error('Dedicated local demo required');
const names=['db','kong','auth','rest','realtime'].map(n=>'supabase_'+n+'_SwiggyCampus');
const containers=JSON.parse(execFileSync('docker',['inspect',...names],{encoding:'utf8'})).map(c=>({name:c.Name.slice(1),state:c.State.Status,health:c.State.Health?.Status??'not-configured',bindings:c.HostConfig.PortBindings,volumes:c.Mounts.map(m=>m.Name).filter(Boolean),networks:Object.keys(c.NetworkSettings.Networks)}));
for(const c of containers){if(c.state!=='running'||(c.health!=='healthy'&&c.health!=='not-configured'))throw Error('Unhealthy container '+c.name);for(const mappings of Object.values(c.bindings??{}))for(const m of mappings??[])if(m.HostIp!=='127.0.0.1')throw Error('Non-loopback binding');}
const network=JSON.parse(execFileSync('docker',['network','inspect','campus_private_local'],{encoding:'utf8'}))[0];
const db=new pg.Client({connectionString:'postgresql://postgres:postgres@127.0.0.1:56322/postgres'});await db.connect();
const secret=(await db.query('select secret=$1 matches from private.payment_secret where id',[env.DEMO_PAYMENT_SECRET])).rows[0].matches;
const jobs=(await db.query('select jobname,active from cron.job')).rows;
const migrations=(await db.query('select version,name from supabase_migrations.schema_migrations order by version')).rows;
await db.end();
const accounts=[];
for(const name of ['student','student2','manager','kitchen','pickup','display','admin','operator']){
 const c=createClient(env.SUPABASE_URL,env.SUPABASE_ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
 const r=await c.auth.signInWithPassword({email:name+'@campus.test',password:'CampusDemo!2026'});if(r.error)throw r.error;
 const verified=await c.auth.getUser();if(verified.error)throw verified.error;
 const membership=await c.from('memberships').select('role,vendor_id').eq('user_id',r.data.user.id).single();if(membership.error)throw membership.error;
 let realtime='not-checked';
 if(name==='student'||name==='kitchen'){
  await c.realtime.setAuth(r.data.session.access_token);
  const topic=name==='student'?'user:'+r.data.user.id:'vendor:'+membership.data.vendor_id;
  const channel=c.channel(topic,{config:{private:true}});
  realtime=await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Realtime timeout')),15000);channel.subscribe(status=>{if(status==='SUBSCRIBED'){clearTimeout(timer);resolve(status);}else if(status==='CHANNEL_ERROR'||status==='TIMED_OUT'){clearTimeout(timer);reject(Error(status));}});});
  await c.removeAllChannels();
 }
 accounts.push({email:name+'@campus.test',role:membership.data.role,auth:'verified',realtime});
 await c.auth.signOut({scope:'local'});
}
const anon=createClient(env.SUPABASE_URL,env.SUPABASE_ANON_KEY,{auth:{persistSession:false}});
const catalogue=await anon.from('menu_items').select('id').eq('active',true).neq('category','QA');if(catalogue.error)throw catalogue.error;
const auth=await fetch(env.SUPABASE_URL+'/auth/v1/health');
const response=await fetch('http://127.0.0.1:5173/api/health'),health=await response.json();
const home=await fetch('http://127.0.0.1:5173/'),html=await home.text();
if(!secret||auth.status!==200||response.status!==200||!health.database||home.status!==200||!html.includes('Masala dosa'))throw Error('Runtime verification failed');
const result={at:new Date().toISOString(),docker:{installed:fs.existsSync('C:/Program Files/Docker/Docker/Docker Desktop.exe'),engine:execFileSync('docker',['version','--format','{{.Server.Version}}'],{encoding:'utf8'}).trim()},containers,network:{name:network.Name,ipv6:network.EnableIPv6,options:network.Options},accounts,paymentSecretMatchesDatabase:secret,environmentVariables:{dedicatedLocalSupabase:true,demoMode:true,privateKeysPresent:Boolean(env.SUPABASE_SERVICE_ROLE_KEY&&env.DEMO_PAYMENT_SECRET)},jobs,migrations,activeConsumerFoods:catalogue.data.length,authHttpStatus:auth.status,app:{url:'http://127.0.0.1:5173/',homeStatus:home.status,catalogueServerRendered:true,health},interactiveBrowser:'Host unavailable; real headless Chromium verified separately. No visible tab opened.'};
fs.writeFileSync('docs/qa/phase-ii/runtime.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
