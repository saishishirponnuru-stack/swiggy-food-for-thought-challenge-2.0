import 'dotenv/config';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import assert from 'node:assert/strict';
import { randomUUID, createHmac } from 'node:crypto';
import pg from 'pg';
if (process.env.DEMO_MODE !== 'true' || process.env.SUPABASE_URL !== 'http://127.0.0.1:56321')
  throw Error('Local demo guard.');
const url = process.env.SUPABASE_URL,
  key = process.env.SUPABASE_ANON_KEY!,
  admin = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false },
  }),
  vendor = '10000000-0000-4000-8000-000000000001';
async function login(name: string) {
  const c = createClient(url!, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await c.auth.signInWithPassword({
    email: name + '@campus.test',
    password: 'CampusDemo!2026',
  });
  if (error) throw error;
  return c;
}
// The demo-provider fixture signs exactly the same actor/order/outcome envelope as the server.
async function rpc(c: SupabaseClient, action: string, payload: Record<string, unknown> = {}) {
  if (action === 'pay') {
    const {
      data: { user },
    } = await c.auth.getUser();
    const tender = String(payload.tender ?? 'demo');
    payload = {
      ...payload,
      tender,
      signature: createHmac('sha256', process.env.DEMO_PAYMENT_SECRET!)
        .update(`campus-demo-v1:${user!.id}:${payload.order_id}:${payload.outcome}:${tender}`)
        .digest('hex'),
    };
  }
  const { data, error } = await c.rpc('campus_api', { action, payload });
  if (error) throw Error(error.message);
  if (data?.error) throw Error(data.error);
  return data;
}
let passed = 0,
  failed = 0;
async function test(name: string, fn: () => Promise<void>) {
  try {
    await fn();
    passed++;
    console.log('PASS ' + name);
  } catch (e) {
    failed++;
    console.error('FAIL ' + name + ': ' + (e as Error).message);
  }
}
const [student, other, manager, kitchen, pickup, display, operator] = await Promise.all(
  ['student', 'student2', 'manager', 'kitchen', 'pickup', 'display', 'operator'].map(login),
);
await rpc(operator, 'demo_clock', { base: '2026-12-02T10:00:00+05:30' });
const item = randomUUID();
await admin.from('menu_items').insert({
  id: item,
  vendor_id: vendor,
  name: 'QA fixture · one unit',
  description: 'Automated DB fixture, not a campus dish',
  category: 'QA',
  price: 100,
  stock: 1,
  station: 'hot',
  minutes: 1,
  image: 'rice',
  sort: 999,
});
const lines = [{ item_id: item, quantity: 1, price: 100 }];
let winner: SupabaseClient = student;
let order: { id: string; token: string; slot: string };
let pass: { secret: string; manual_code: string };
async function slots(c = student, cart = lines) {
  return rpc(c, 'offers', { lines: cart });
}
await test('Anonymous direct order reads denied', async () => {
  const anon = createClient(url!, key);
  const r = await anon.from('orders').select('*');
  assert.ok(r.error || r.data?.length === 0);
  const p = await anon.rpc('campus_api', { action: 'reserve', payload: {} });
  assert.ok(p.error);
});
await test('Server recomputes feasible windows without reserving stock', async () => {
  const offers = await slots();
  assert.equal(offers.length, 9);
  const { data } = await admin.from('menu_items').select('stock').eq('id', item).single();
  assert.equal(data?.stock, 1);
});
await test('Two independent students compete for the final item atomically', async () => {
  const slot = (await slots())[0];
  const attempts = await Promise.allSettled([
    rpc(student, 'reserve', { lines, slot, idempotency: randomUUID() }),
    rpc(other, 'reserve', { lines, slot, idempotency: randomUUID() }),
  ]);
  assert.equal(attempts.filter((r) => r.status === 'fulfilled').length, 1);
  const index = attempts.findIndex((r) => r.status === 'fulfilled');
  winner = index === 0 ? student : other;
  order = (attempts[index] as PromiseFulfilledResult<typeof order>).value;
  assert.match(order.token, /^[0-9A-F]{6}$/);
  const { data } = await admin.from('menu_items').select('stock').eq('id', item).single();
  assert.equal(data?.stock, 0);
});
await test('Ownership blocks other student direct RPC and RLS reads', async () => {
  const outsider = winner === student ? other : student;
  const { data } = await outsider.from('orders').select('*').eq('id', order.id);
  assert.equal(data?.length, 0);
  await assert.rejects(
    () => rpc(outsider, 'pay', { order_id: order.id, outcome: 'success' }),
    /SCOPE|OWNER/,
  );
});
await test('Public display tokens cannot identify two orders at the same vendor on one day', async () => {
  const { data: existing, error: readError } = await admin
    .from('orders')
    .select('*')
    .eq('id', order.id)
    .single();
  assert.equal(readError, null);
  const duplicate = await admin
    .from('orders')
    .insert({ ...existing, id: randomUUID(), idempotency: randomUUID() });
  assert.equal(duplicate.error?.code, '23505');
  assert.match(duplicate.error?.message ?? '', /orders_public_token_day/);
});
await test('Failure and pending never confirm fulfilment', async () => {
  const a = await rpc(winner, 'pay', { order_id: order.id, outcome: 'failure' });
  assert.equal(a.status, 'HELD');
  assert.equal(a.payment, 'FAILED');
  const b = await rpc(winner, 'pay', { order_id: order.id, outcome: 'pending' });
  assert.equal(b.payment, 'PENDING');
});
await test('Unsigned direct payment callback cannot confirm an order', async () => {
  const { error } = await winner.rpc('campus_api', {
    action: 'pay',
    payload: { order_id: order.id, outcome: 'success' },
  });
  assert.match(error?.message ?? '', /INVALID_PROVIDER_EVENT/);
});
await test('Successful demo payment and duplicate callback are idempotent', async () => {
  await rpc(winner, 'pay', { order_id: order.id, outcome: 'success' });
  const b = await rpc(winner, 'pay', { order_id: order.id, outcome: 'success' });
  assert.equal(b.status, 'CONFIRMED');
  const { data } = await admin
    .from('payment_events')
    .select('*')
    .eq('order_id', order.id)
    .eq('event', 'DEMO_SUCCEEDED');
  assert.equal(data?.length, 1);
});
await test('Student cannot mutate kitchen state through RPC or REST', async () => {
  await assert.rejects(
    () => rpc(winner, 'advance', { order_id: order.id, status: 'ACCEPTED' }),
    /STAFF/,
  );
  const r = await winner.from('orders').update({ status: 'READY' }).eq('id', order.id);
  assert.ok(r.error);
});
await test('Preparation cannot start before its reserved resource interval', async () => {
  await rpc(kitchen, 'advance', { order_id: order.id, status: 'ACCEPTED' });
  await assert.rejects(
    () => rpc(kitchen, 'advance', { order_id: order.id, status: 'PREPARING' }),
    /NOT_DUE/,
  );
  await rpc(operator, 'demo_clock', {
    base: new Date(new Date(order.slot).getTime() - 2 * 60000).toISOString(),
  });
});
await test('Kitchen requires all item jobs before READY', async () => {
  await rpc(kitchen, 'advance', { order_id: order.id, status: 'PREPARING' });
  await assert.rejects(
    () => rpc(kitchen, 'advance', { order_id: order.id, status: 'READY' }),
    /TASKS_INCOMPLETE/,
  );
  const { data } = await kitchen.from('preparation_jobs').select('*').eq('order_id', order.id);
  assert.ok(data?.length);
  for (const j of data!) await rpc(kitchen, 'job', { order_id: order.id, job_id: j.id });
  const ready = await rpc(kitchen, 'advance', { order_id: order.id, status: 'READY' });
  assert.equal(ready.status, 'READY');
});
await test('Pickup pass rotation revokes old secret; lookup does not redeem', async () => {
  const old = await rpc(winner, 'pass', { order_id: order.id });
  pass = await rpc(winner, 'pass', { order_id: order.id });
  assert.equal(pass.secret.length, 64);
  await assert.rejects(() => rpc(pickup, 'lookup', { credential: old.secret }), /INVALID/);
  const match = await rpc(pickup, 'lookup', { credential: pass.secret });
  assert.equal(match.status, 'READY');
});
await test('Public board projection has no owner, order ID, price or credential', async () => {
  const tokens = await rpc(display, 'display');
  const token = tokens.find((t: { token: string }) => t.token === order.token);
  assert.ok(token);
  assert.deepEqual(Object.keys(token).sort(), ['counter', 'status', 'token']);
  const direct = await display.from('orders').select('*');
  assert.equal(direct.data?.length, 0);
});
await test('Atomic handover permits one collector and rejects duplicate', async () => {
  const results = await Promise.allSettled([
    rpc(pickup, 'redeem', { credential: pass.secret }),
    rpc(pickup, 'redeem', { credential: pass.secret }),
  ]);
  assert.equal(results.filter((r) => r.status === 'fulfilled').length, 1);
  assert.ok(
    results.some((r) => r.status === 'rejected' && /ALREADY_COLLECTED/.test(String(r.reason))),
  );
});
await rpc(operator, 'demo_clock', { base: '2026-12-02T10:00:00+05:30' });
await test('Cancellation after preparation cannot restock perishable food', async () => {
  await assert.rejects(() => rpc(winner, 'cancel', { order_id: order.id }), /CANCELLATION_CLOSED/);
  const { data } = await admin.from('menu_items').select('stock').eq('id', item).single();
  assert.equal(data?.stock, 0);
});
await rpc(manager, 'stock', { item_id: item, delta: 20, reason: 'QA stock fixture replenishment' });
await test('Retrying reserve key cannot double decrement stock', async () => {
  const idempotency = randomUUID(),
    slot = (await slots())[1];
  const a = await rpc(student, 'reserve', { lines, slot, idempotency });
  const b = await rpc(student, 'reserve', { lines, slot, idempotency });
  assert.equal(a.id, b.id);
  await rpc(student, 'cancel', { order_id: a.id });
  const { data } = await admin.from('menu_items').select('stock').eq('id', item).single();
  assert.equal(data?.stock, 20);
});
await test('Paid cancellation refunds once and conserves stock', async () => {
  const a = await rpc(student, 'reserve', {
    lines,
    slot: (await slots())[2],
    idempotency: randomUUID(),
  });
  await rpc(student, 'pay', { order_id: a.id, outcome: 'success' });
  await rpc(student, 'cancel', { order_id: a.id });
  const b = await rpc(student, 'cancel', { order_id: a.id });
  assert.equal(b.payment, 'REFUNDED');
  const { data } = await admin
    .from('stock_ledger')
    .select('*')
    .eq('order_id', a.id)
    .eq('reason', 'CANCEL');
  assert.equal(data?.length, 1);
});
await test('Expired hold releases stock once and rejects a late payment', async () => {
  const a = await rpc(student, 'reserve', {
    lines,
    slot: (await slots())[5],
    idempotency: randomUUID(),
  });
  await rpc(operator, 'demo_clock', { base: '2026-12-02T10:06:00+05:30' });
  await assert.rejects(
    () => rpc(student, 'pay', { order_id: a.id, outcome: 'success' }),
    /EXPIRED/,
  );
  await slots();
  const { data } = await admin
    .from('stock_ledger')
    .select('*')
    .eq('order_id', a.id)
    .eq('reason', 'EXPIRE');
  assert.equal(data?.length, 1);
  const { data: balance } = await admin.from('menu_items').select('stock').eq('id', item).single();
  assert.equal(balance?.stock, 20);
});
await test('Price revalidation rejects stale client total', async () => {
  await assert.rejects(
    () =>
      rpc(student, 'reserve', {
        lines: [{ ...lines[0], price: 1 }],
        slot: '2026-12-02T10:30:00+05:30',
        idempotency: randomUUID(),
      }),
    /PRICE_CHANGED/,
  );
});
await test('Protected packing allocation cannot be consumed by digital checkouts', async () => {
  const held: string[] = [];
  const slot = (await slots())[8];
  try {
    for (let j = 0; j < 3; j++) {
      const a = await rpc(student, 'reserve', { lines, slot, idempotency: randomUUID() });
      held.push(a.id);
    }
    await assert.rejects(
      () => rpc(other, 'reserve', { lines, slot, idempotency: randomUUID() }),
      /COUNTER_FULL/,
    );
    const pos = await rpc(manager, 'reserve', { lines, slot, idempotency: randomUUID() });
    assert.equal(pos.channel, 'walkin');
    await rpc(manager, 'cancel', { order_id: pos.id });
  } finally {
    for (const id of held) await rpc(student, 'cancel', { order_id: id });
  }
});
await test('Paused station stops new offers and closed hours reject reservations', async () => {
  await rpc(manager, 'station', { station: 'hot', paused: true });
  assert.deepEqual(await slots(), []);
  await rpc(manager, 'station', { station: 'hot', paused: false });
  await assert.rejects(
    () =>
      rpc(student, 'reserve', {
        lines,
        slot: '2026-12-02T20:00:00+05:30',
        idempotency: randomUUID(),
      }),
    /CLOSED/,
  );
});
await test('Pickup credentials cannot be used by students', async () => {
  await assert.rejects(
    () => rpc(student, 'redeem', { credential: pass.secret }),
    /PICKUP_PERMISSION/,
  );
});
await test('User-editable metadata cannot confer merchant privileges', async () => {
  await student.auth.updateUser({ data: { role: 'manager' } });
  await assert.rejects(
    () => rpc(student, 'stock', { item_id: item, delta: 1, reason: 'Unauthorized test change' }),
    /MANAGER_REQUIRED/,
  );
});
let group: { code: string; preferred_slot: string };
await test('Group joining reserves nothing and discloses no peer payment details', async () => {
  const slot = (await slots())[4];
  group = await rpc(student, 'group_create', { slot });
  await assert.rejects(() => rpc(other, 'group_get', { code: group.code }), /MEMBERSHIP/);
  const joined = await rpc(other, 'group_join', { code: group.code });
  assert.equal(joined.members, 2);
  assert.equal(joined.confirmed_members, 0);
  assert.deepEqual(Object.keys(joined).sort(), [
    'code',
    'confirmed_members',
    'expires_at',
    'is_owner',
    'members',
    'my_order',
    'preferred_slot',
  ]);
  assert.equal(joined.is_owner, false);
  assert.equal(joined.my_order, null);
  const raw = await other.from('groups').select('*');
  assert.ok(raw.error);
});
await test('Group order pays separately and cannot silently move a confirmed window', async () => {
  const a = await rpc(student, 'group_order', {
    code: group.code,
    slot: group.preferred_slot,
    lines,
    idempotency: randomUUID(),
  });
  await rpc(student, 'pay', { order_id: a.id, outcome: 'success' });
  const info = await rpc(other, 'group_get', { code: group.code });
  assert.equal(info.confirmed_members, 1);
  await assert.rejects(
    () =>
      rpc(other, 'group_order', {
        code: group.code,
        slot: '2026-12-02T12:00:00+05:30',
        lines,
        idempotency: randomUUID(),
      }),
    /INCOMPATIBLE/,
  );
  await rpc(student, 'cancel', { order_id: a.id });
});
await test('Expired group code cannot be used to join', async () => {
  await rpc(operator, 'demo_clock', { base: '2026-12-02T11:10:00+05:30' });
  await assert.rejects(() => rpc(other, 'group_join', { code: group.code }), /EXPIRED/);
  await rpc(operator, 'demo_clock', { base: '2026-12-02T10:06:00+05:30' });
});
let batch: { id: string; collection_start: string };
let dropOrder: { id: string };
await test('Drop cap and normal capacity admit at most one competing portion', async () => {
  const slot = (await slots())[5];
  batch = await rpc(manager, 'batch_create', {
    item_id: item,
    title: 'QA fictional batch',
    quantity_cap: 1,
    walk_in_stock: 2,
    collection_start: slot,
    collection_end: new Date(new Date(slot).getTime() + 20 * 60000).toISOString(),
  });
  const outcomes = await Promise.allSettled([
    rpc(student, 'drop_order', { batch_id: batch.id, price: 100, slot, idempotency: randomUUID() }),
    rpc(other, 'drop_order', { batch_id: batch.id, price: 100, slot, idempotency: randomUUID() }),
  ]);
  assert.equal(outcomes.filter((r) => r.status === 'fulfilled').length, 1);
  const index = outcomes.findIndex((r) => r.status === 'fulfilled');
  winner = index === 0 ? student : other;
  dropOrder = (outcomes[index] as PromiseFulfilledResult<typeof dropOrder>).value;
  await rpc(winner, 'cancel', { order_id: dropOrder.id });
});
await test('Drop cancellation releases its cap without double inventory decrement', async () => {
  const idempotency = randomUUID();
  const a = await rpc(student, 'drop_order', {
    batch_id: batch.id,
    price: 100,
    slot: batch.collection_start,
    idempotency,
  });
  const b = await rpc(student, 'drop_order', {
    batch_id: batch.id,
    price: 100,
    slot: batch.collection_start,
    idempotency,
  });
  assert.equal(a.id, b.id);
  await rpc(student, 'cancel', { order_id: a.id });
  await rpc(manager, 'batch_pause', { batch_id: batch.id, paused: true });
  await assert.rejects(
    () =>
      rpc(student, 'drop_order', {
        batch_id: batch.id,
        price: 100,
        slot: batch.collection_start,
        idempotency: randomUUID(),
      }),
    /UNAVAILABLE/,
  );
});
await test('Protected walk-in item stock cannot be sold digitally', async () => {
  const { data: balance } = await admin.from('menu_items').select('stock').eq('id', item).single();
  await rpc(manager, 'stock', {
    item_id: item,
    delta: 2 - balance!.stock,
    reason: 'QA protected-stock edge case',
  });
  assert.deepEqual(await slots(), []);
  const pos = await rpc(manager, 'reserve', {
    lines,
    slot: '2026-12-02T11:00:00+05:30',
    idempotency: randomUUID(),
  });
  await rpc(manager, 'cancel', { order_id: pos.id });
  await rpc(manager, 'stock', { item_id: item, delta: 18, reason: 'QA stock restoration' });
});
await test('Pickup rejects the correct credential at the wrong vendor', async () => {
  const vid = randomUUID(),
    email = `qa-pickup-${vid}@campus.test`;
  await admin.from('vendors').insert({
    id: vid,
    campus_id: '00000000-0000-4000-8000-000000000001',
    name: 'QA-only scope fixture',
  });
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password: 'CampusDemo!2026',
    email_confirm: true,
  });
  if (error) throw error;
  await admin.from('memberships').insert({
    user_id: data.user.id,
    campus_id: '00000000-0000-4000-8000-000000000001',
    vendor_id: vid,
    role: 'pickup',
  });
  const wrong = createClient(url!, key, { auth: { persistSession: false } });
  await wrong.auth.signInWithPassword({ email, password: 'CampusDemo!2026' });
  await assert.rejects(
    () => rpc(wrong, 'lookup', { credential: pass.secret }),
    /INVALID_PICKUP_CREDENTIAL/,
  );
});
await test('CSV import is atomic and rejects unauthorized merchants or foreign item IDs', async () => {
  const row = {
    id: item,
    name: 'QA CSV menu',
    description: 'QA-only authorized menu import fixture',
    category: 'Snacks',
    price: 200,
    stock: 19,
    vegetarian: true,
    active: true,
    station: 'hot',
    minutes: 1,
    image: 'rice',
  };
  await assert.rejects(
    () => rpc(student, 'menu_import', { rows: [row], reason: 'Unauthorized CSV' }),
    /MANAGER_REQUIRED/,
  );
  await assert.rejects(
    () =>
      rpc(manager, 'menu_import', {
        rows: [row, { ...row, id: 'ffffffff-ffff-4fff-8fff-ffffffffffff' }],
        reason: 'QA atomic rollback',
      }),
    /ITEM_SCOPE/,
  );
  const { data } = await admin.from('menu_items').select('price,stock').eq('id', item).single();
  assert.equal(data?.price, 100);
  assert.equal(data?.stock, 20);
  const imported = await rpc(manager, 'menu_import', {
    rows: [{ ...row, price: 100, stock: 20 }],
    reason: 'QA successful CSV review',
  });
  assert.equal(imported.rows, 1);
});
await test('Capacity reduction cannot invalidate existing commitments', async () => {
  const held: string[] = [];
  const slot = (await slots())[8];
  try {
    for (let j = 0; j < 3; j++)
      held.push((await rpc(student, 'reserve', { lines, slot, idempotency: randomUUID() })).id);
    await assert.rejects(
      () => rpc(manager, 'station', { station: 'packing', parallel: 2, walk_in: 1, paused: false }),
      /CAPACITY_COMMITTED/,
    );
  } finally {
    for (const id of held) await rpc(student, 'cancel', { order_id: id });
  }
});
await test('Background expiry uses the same idempotent release path without a student request', async () => {
  const o = await rpc(student, 'reserve', {
    lines,
    slot: (await slots())[5],
    idempotency: randomUUID(),
  });
  await rpc(operator, 'demo_clock', { base: '2026-12-02T10:12:00+05:30' });
  const sql = new pg.Client({
    connectionString: 'postgresql://postgres:postgres@127.0.0.1:56322/postgres',
  });
  await sql.connect();
  await sql.query('select private.expire_holds()');
  await sql.query('select private.expire_holds()');
  const job = await sql.query("select active from cron.job where jobname='campus-demo-expiry'");
  assert.equal(job.rows[0].active, true);
  await sql.end();
  const { data } = await admin
    .from('stock_ledger')
    .select('*')
    .eq('order_id', o.id)
    .eq('reason', 'EXPIRE');
  assert.equal(data?.length, 1);
  await rpc(operator, 'demo_clock', { base: '2026-12-02T10:06:00+05:30' });
});
await test('Expired ready hold and expired pickup credentials are refused; disposal refunds without restock', async () => {
  const o = await rpc(student, 'reserve', {
    lines,
    slot: (await slots())[2],
    idempotency: randomUUID(),
  });
  await rpc(student, 'pay', { order_id: o.id, outcome: 'success' });
  await rpc(kitchen, 'advance', { order_id: o.id, status: 'ACCEPTED' });
  await rpc(operator, 'demo_clock', {
    base: new Date(new Date(o.slot).getTime() - 60000).toISOString(),
  });
  await rpc(kitchen, 'advance', { order_id: o.id, status: 'PREPARING' });
  const { data: jobs } = await kitchen.from('preparation_jobs').select('id').eq('order_id', o.id);
  for (const j of jobs!) await rpc(kitchen, 'job', { order_id: o.id, job_id: j.id });
  await rpc(kitchen, 'advance', { order_id: o.id, status: 'READY' });
  const p = await rpc(student, 'pass', { order_id: o.id });
  await rpc(operator, 'demo_clock', {
    base: new Date(new Date(o.slot).getTime() + 11 * 60000).toISOString(),
  });
  await assert.rejects(
    () => rpc(pickup, 'lookup', { credential: p.secret }),
    /READY_HOLD_EXCEEDED/,
  );
  await rpc(operator, 'demo_clock', {
    base: new Date(new Date(o.slot).getTime() + 3 * 60 * 60000).toISOString(),
  });
  await assert.rejects(() => rpc(pickup, 'lookup', { credential: p.secret }), /PICKUP_EXPIRED/);
  const { data: before } = await admin.from('menu_items').select('stock').eq('id', item).single();
  const resolved = await rpc(manager, 'dispose', {
    order_id: o.id,
    reason: 'QA expired prepared food disposal',
  });
  assert.equal(resolved.payment, 'REFUNDED');
  assert.equal(resolved.disposition, 'discarded');
  const { data: after } = await admin.from('menu_items').select('stock').eq('id', item).single();
  assert.equal(before?.stock, after?.stock);
  await rpc(operator, 'demo_clock', { base: '2026-12-02T10:06:00+05:30' });
});
await test('Database composite foreign keys reject cross-campus order relationships', async () => {
  const campus = randomUUID();
  await admin
    .from('campuses')
    .insert({ id: campus, name: 'QA-only second campus', dataset: 'demo' });
  const attempted = await admin.from('orders').update({ campus_id: campus }).eq('id', order.id);
  assert.equal(attempted.error?.code, '23503');
});
await test('Inventory equals initial fixture stock plus all immutable ledger deltas', async () => {
  const { data: ledger } = await admin.from('stock_ledger').select('delta').eq('item_id', item);
  const { data: balance } = await admin.from('menu_items').select('stock').eq('id', item).single();
  assert.equal(balance?.stock, 1 + ledger!.reduce((s, l) => s + l.delta, 0));
});
await admin.from('menu_items').update({ active: false }).eq('id', item);
console.log(`${passed} passed, ${failed} failed. DB fixture retained inactive for audit.`);
if (failed) process.exitCode = 1;
