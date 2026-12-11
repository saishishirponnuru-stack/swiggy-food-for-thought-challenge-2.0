import 'dotenv/config';
import {createClient} from '@supabase/supabase-js';
if(process.env.SUPABASE_URL!=='http://127.0.0.1:56321')throw Error('Not local');
const client=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_ANON_KEY,{auth:{persistSession:false}});
const login=await client.auth.signInWithPassword({email:'operator@campus.test',password:'CampusDemo!2026'});if(login.error)throw login.error;
for(const payload of [{base:'2026-12-06T20:11:00+05:30'},{command:'freeze'}]){const r=await client.rpc('campus_api',{action:'demo_clock',payload});if(r.error||r.data.error)throw Error('Clock change rejected');}
