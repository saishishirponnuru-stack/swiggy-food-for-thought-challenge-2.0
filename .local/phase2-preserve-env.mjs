import fs from 'node:fs';
import { parse } from 'dotenv';
const original = fs.readFileSync('.local/phase2-env.original');
const current = fs.readFileSync('.env');
const before = parse(original), after = parse(current);
if (!['SUPABASE_URL','SUPABASE_ANON_KEY','SUPABASE_SERVICE_ROLE_KEY','DEMO_PAYMENT_SECRET'].every(key=>before[key]===after[key])) throw Error('Local environment credentials changed unexpectedly');
if (!original.equals(current)) fs.writeFileSync('.env',original);
console.log(JSON.stringify({existingCredentialsMatch:true,originalEnvironmentPreserved:true}));
