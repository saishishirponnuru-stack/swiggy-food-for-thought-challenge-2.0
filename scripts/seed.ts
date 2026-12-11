import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';
import pg from 'pg';
const url = process.env.SUPABASE_URL ?? '';
if (process.env.DEMO_MODE !== 'true' || url !== 'http://127.0.0.1:56321')
  throw Error('Seed is restricted to this dedicated local demo.');
const db = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
  auth: { persistSession: false },
});
if (!process.env.DEMO_PAYMENT_SECRET || process.env.DEMO_PAYMENT_SECRET.length < 64)
  throw Error('Run node scripts/configure-local.mjs first.');
const sql = new pg.Client({
  connectionString: 'postgresql://postgres:postgres@127.0.0.1:56322/postgres',
});
await sql.connect();
await sql.query(
  'insert into private.payment_secret(id,secret)values(true,$1)on conflict(id)do update set secret=excluded.secret',
  [process.env.DEMO_PAYMENT_SECRET],
);
await sql.end();
const {
  data: { users },
  error,
} = await db.auth.admin.listUsers({ perPage: 100 });
if (error) throw error;
for (const role of [
  'student',
  'student2',
  'manager',
  'kitchen',
  'pickup',
  'display',
  'admin',
  'operator',
]) {
  const email = `${role}@campus.test`;
  let user = users.find((u) => u.email === email);
  if (!user) {
    const { data, error } = await db.auth.admin.createUser({
      email,
      password: 'CampusDemo!2026',
      email_confirm: true,
    });
    if (error) throw error;
    user = data.user;
  }
  const { error: problem } = await db.from('memberships').upsert({
    user_id: user.id,
    campus_id: '00000000-0000-4000-8000-000000000001',
    vendor_id: ['student', 'student2', 'admin'].includes(role)
      ? null
      : '10000000-0000-4000-8000-000000000001',
    role: role === 'student2' ? 'student' : role,
  });
  if (problem) throw problem;
}
console.log('8 fictional local accounts ensured; existing orders and stock preserved.');
