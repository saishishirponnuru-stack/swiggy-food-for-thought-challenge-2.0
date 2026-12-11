import 'dotenv/config';import {createClient}from '@supabase/supabase-js';import {randomUUID}from 'node:crypto';
const db=createClient(process.env.SUPABASE_URL!,process.env.SUPABASE_ANON_KEY!,{auth:{persistSession:false}});await db.auth.signInWithPassword({email:'student@campus.test',password:'CampusDemo!2026'});
const clock=await db.rpc('campus_api',{action:'clock'});console.log(clock.data);const now=new Date(clock.data.now);const slot=new Date(Math.ceil((now.getTime()+30*60000)/300000)*300000).toISOString();
const r=await db.rpc('campus_api',{action:'reserve',payload:{idempotency:randomUUID(),slot,lines:[{item_id:'20000000-0000-4000-8000-000000000001',quantity:1,price:4500}]}});console.log(r);if(r.data?.id)await db.rpc('campus_api',{action:'cancel',payload:{order_id:r.data.id}});
