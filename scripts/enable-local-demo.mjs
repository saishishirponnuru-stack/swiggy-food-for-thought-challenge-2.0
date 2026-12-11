import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';
import { randomBytes } from 'node:crypto';
import { appendFileSync } from 'node:fs';
if (process.env.SUPABASE_URL !== 'http://127.0.0.1:56321' || process.env.DEMO_MODE !== 'true')
  throw Error('Dedicated local stack required');
const client = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});
const email = 'walkthrough@campus.test',
  password = process.env.LOCAL_STUDENT_DEMO_PASSWORD || randomBytes(36).toString('base64url');
const { data, error } = await client.auth.admin.listUsers({ perPage: 1000 });
if (error) throw error;
let user = data.users.find((u) => u.email === email);
if (!user) {
  const created = await client.auth.admin.createUser({ email, password, email_confirm: true });
  if (created.error) throw created.error;
  user = created.data.user;
}
const member = await client.from('memberships').select('role').eq('user_id', user.id).maybeSingle();
if (member.error) throw member.error;
if (member.data && member.data.role !== 'student') throw Error('Unexpected membership');
if (!member.data) {
  const r = await client
    .from('memberships')
    .insert({
      user_id: user.id,
      role: 'student',
      campus_id: '00000000-0000-4000-8000-000000000001',
    });
  if (r.error) throw r.error;
}
const check = await createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY, {
  auth: { persistSession: false },
}).auth.signInWithPassword({ email, password });
if (check.error)
  throw Error('Dedicated demo account credentials do not match; no existing credential changed');
if (!process.env.LOCAL_STUDENT_DEMO_PASSWORD)
  appendFileSync('.env', '\nLOCAL_STUDENT_DEMO_PASSWORD=' + password + '\n');
console.log('Local walkthrough student enabled');
