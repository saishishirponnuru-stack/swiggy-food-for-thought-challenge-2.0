import 'dotenv/config';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import pg from 'pg';
import assert from 'node:assert/strict';
import { randomUUID, createHmac } from 'node:crypto';
if (process.env.DEMO_MODE !== 'true' || process.env.SUPABASE_URL !== 'http://127.0.0.1:56321')
  throw Error('Dedicated local demo only');
const url = process.env.SUPABASE_URL,
  key = process.env.SUPABASE_ANON_KEY!,
  admin = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false },
  }),
  vendor = '10000000-0000-4000-8000-000000000001',
  campus = '00000000-0000-4000-8000-000000000001';
const sql = new pg.Client({
  connectionString: 'postgresql://postgres:postgres@127.0.0.1:56322/postgres',
});
await sql.connect();
const {
  data: { users },
  error,
} = await admin.auth.admin.listUsers({ perPage: 100 });
if (error) throw error;
for (const name of ['phase2-concurrency', 'phase2a', 'phase2b']) {
  let user = users.find((u) => u.email === `${name}@campus.test`);
  if (!user) {
    const { data, error } = await admin.auth.admin.createUser({
      email: `${name}@campus.test`,
      password: 'CampusDemo!2026',
      email_confirm: true,
    });
    if (error) throw error;
    user = data.user!;
  }
  const { data: membership } = await admin
    .from('memberships')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle();
  if (!membership) {
    const r = await admin
      .from('memberships')
      .insert({ user_id: user.id, campus_id: campus, role: 'student' });
    if (r.error) throw r.error;
  }
}
async function login(name: string) {
  const c = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const r = await c.auth.signInWithPassword({
    email: `${name}@campus.test`,
    password: 'CampusDemo!2026',
  });
  if (r.error) throw r.error;
  return c;
}
async function rpc(c: SupabaseClient, action: string, payload: Record<string, unknown> = {}) {
  if (action === 'pay') {
    const {
      data: { user },
    } = await c.auth.getUser();
    payload = {
      ...payload,
      tender: 'demo',
      signature: createHmac('sha256', process.env.DEMO_PAYMENT_SECRET!)
        .update(`campus-demo-v1:${user!.id}:${payload.order_id}:${payload.outcome}:demo`)
        .digest('hex'),
    };
  }
  const { data, error } = await c.rpc('campus_api', { action, payload });
  if (error) throw Error(error.message);
  if (data?.error) throw Error(data.error);
  return data;
}
const [student, operator] = await Promise.all([login('phase2-concurrency'), login('operator')]);
const item = randomUUID();
let passed = 0;
const createdOrders: string[] = [];
try {
  await rpc(operator, 'demo_clock', { base: '2026-12-03T10:00:00+05:30' });
  await sql.query(
    "insert into public.menu_items(id,vendor_id,name,description,category,price,stock,station,minutes,image)values($1,$2,'Phase II concurrency fixture','Retained inactive after actual concurrent Auth/RPC test','QA',5000,50,'hot',1,'rice')",
    [item, vendor],
  );
  await rpc(student, 'cart_update', { request_id: randomUUID(), clear: true });
  await Promise.all(
    Array.from({ length: 8 }, () =>
      rpc(student, 'cart_update', {
        request_id: randomUUID(),
        changes: [{ item_id: item, options: [], delta: 1 }],
      }),
    ),
  );
  let r = await student.from('carts').select('lines').single();
  assert.equal(r.data!.lines[0].quantity, 8);
  console.log('PASS Eight concurrent authenticated deltas conserve the final quantity');
  passed++;
  const nonce = { request_id: randomUUID(), changes: [{ item_id: item, options: [], delta: 1 }] };
  await Promise.all(Array.from({ length: 6 }, () => rpc(student, 'cart_update', nonce)));
  r = await student.from('carts').select('lines').single();
  assert.equal(r.data!.lines[0].quantity, 9);
  console.log('PASS Concurrent replay of one cart nonce adds once');
  passed++;
  const claims = await Promise.all(Array.from({ length: 4 }, () => rpc(student, 'rewards_claim')));
  assert.ok(claims.every((c) => c.balance === claims[0].balance));
  assert.equal(claims[3].history.filter((e: { kind: string }) => e.kind === 'WELCOME').length, 1);
  console.log('PASS Concurrent real Auth welcome requests issue one funded grant');
  passed++;
  const before = await rpc(student, 'rewards');
  assert.equal(before.available, 500);
  const lines = [{ item_id: item, quantity: 1, price: 5000 }];
  const slots = await rpc(student, 'offers', { lines });
  assert.ok(slots.length);
  const attempts = await Promise.allSettled(
    Array.from({ length: 2 }, () =>
      rpc(student, 'reserve', {
        lines,
        slot: slots[2],
        idempotency: randomUUID(),
        reward_points: 500,
      }),
    ),
  );
  const wins = attempts.filter((r) => r.status === 'fulfilled');
  assert.equal(wins.length, 1);
  const order = (wins[0] as PromiseFulfilledResult<{ id: string }>).value;
  createdOrders.push(order.id);
  assert.match(
    String((attempts.find((r) => r.status === 'rejected') as PromiseRejectedResult).reason),
    /REWARDS_BALANCE/,
  );
  assert.equal((await rpc(student, 'rewards')).reserved, 500);
  console.log('PASS Competing reservations cannot double-spend the available rewards balance');
  passed++;
  await Promise.all([
    rpc(student, 'pay', { order_id: order.id, outcome: 'success' }),
    rpc(student, 'pay', { order_id: order.id, outcome: 'success' }),
  ]);
  assert.equal((await rpc(student, 'rewards')).balance, 0);
  const events = await student.from('reward_ledger').select('kind').eq('order_id', order.id);
  assert.equal(events.data!.filter((e) => e.kind === 'REDEEM').length, 1);
  console.log('PASS Concurrent signed callbacks debit credits once');
  passed++;
  await Promise.all([
    rpc(student, 'cancel', { order_id: order.id }),
    rpc(student, 'cancel', { order_id: order.id }),
  ]);
  const after = await rpc(student, 'rewards');
  assert.equal(after.balance, 500);
  assert.equal(after.reserved, 0);
  const {
    rows: [stock],
  } = await sql.query('select stock from public.menu_items where id=$1', [item]);
  assert.equal(stock.stock, 50);
  console.log('PASS Concurrent cancellation restores rewards and inventory exactly once');
  passed++;
  const other = await login('phase2a');
  const options = await rpc(student, 'group_options');
  const invitation = await rpc(student, 'group_create', { slot: options.options[0] });
  // Hold a real closure uncommitted while an independently authenticated join arrives.
  // The join must wait for the row lock and re-evaluate expiration after commit.
  await sql.query('begin');
  try {
    await sql.query('update public.groups set expires_at=private.demo_now() where code=$1', [
      invitation.code,
    ]);
    let settled = false;
    const joining = rpc(other, 'group_join', { code: invitation.code }).then(
      () => {
        settled = true;
        return 'JOINED';
      },
      (error: Error) => {
        settled = true;
        return error.message;
      },
    );
    await new Promise((resolve) => setTimeout(resolve, 200));
    const joinedBeforeClosure = settled;
    await sql.query('commit');
    assert.equal(joinedBeforeClosure, false);
    assert.match(await joining, /GROUP_NOT_FOUND_OR_EXPIRED/);
  } catch (error) {
    await sql.query('rollback');
    throw error;
  }
  console.log(
    'PASS Authenticated invitation join waits for closure and rejects the closed invitation',
  );
  passed++;
} finally {
  for (const id of createdOrders) await rpc(student, 'cancel', { order_id: id }).catch(() => {});
  await rpc(student, 'cart_update', { request_id: randomUUID(), clear: true });
  await sql.query('update public.menu_items set active=false where id=$1', [item]);
  await sql.end();
}
console.log(
  `${passed} passed. Dedicated fictional QA users and inactive ledger-backed fixture retained; original accounts untouched.`,
);
