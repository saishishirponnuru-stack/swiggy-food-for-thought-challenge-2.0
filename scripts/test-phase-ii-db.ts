import 'dotenv/config';
import pg from 'pg';
import assert from 'node:assert/strict';
import { randomUUID, createHmac } from 'node:crypto';
if (process.env.DEMO_MODE !== 'true' || process.env.SUPABASE_URL !== 'http://127.0.0.1:56321')
  throw Error('Dedicated local demo only');
const db = new pg.Client({
  connectionString: 'postgresql://postgres:postgres@127.0.0.1:56322/postgres',
});
await db.connect();
const { rows: users } = await db.query(
  'select u.id,m.role from auth.users u join public.memberships m on m.user_id=u.id where u.email=any($1)',
  [
    [
      'student@campus.test',
      'student2@campus.test',
      'kitchen@campus.test',
      'pickup@campus.test',
      'operator@campus.test',
      'admin@campus.test',
    ],
  ],
);
const student = users.find((u) => u.role === 'student')!.id,
  kitchen = users.find((u) => u.role === 'kitchen')!.id,
  pickup = users.find((u) => u.role === 'pickup')!.id,
  operator = users.find((u) => u.role === 'operator')!.id,
  campusAdmin = users.find((u) => u.role === 'admin')!.id;
const item = randomUUID(),
  vendor = '10000000-0000-4000-8000-000000000001',
  actor = student;
let passed = 0,
  failed = 0;
async function clock(base: string) {
  await db.query('reset role');
  await db.query('update private.demo_clock set base=$1,started=clock_timestamp() where id', [
    base,
  ]);
}
async function rpc(action: string, payload: Record<string, unknown> = {}, who = actor) {
  await db.query('set local role authenticated');
  await db.query("select set_config('request.jwt.claim.sub',$1,true)", [who]);
  if (action === 'pay')
    payload = {
      ...payload,
      tender: 'demo',
      signature: createHmac('sha256', process.env.DEMO_PAYMENT_SECRET!)
        .update(`campus-demo-v1:${who}:${payload.order_id}:${payload.outcome}:demo`)
        .digest('hex'),
    };
  const {
    rows: [row],
  } = await db.query('select public.campus_api($1,$2::jsonb)result', [
    action,
    JSON.stringify(payload),
  ]);
  if (row.result?.error) throw Error(row.result.error);
  return row.result;
}
async function expectReject(fn: () => Promise<unknown>, pattern: RegExp) {
  await db.query('savepoint rejection');
  let caught = false;
  try {
    await fn();
  } catch (error) {
    await db.query('rollback to rejection');
    assert.match((error as Error).message, pattern);
    caught = true;
  }
  assert.ok(caught, 'Expected rejection');
}
async function test(name: string, fn: () => Promise<void>) {
  await db.query('savepoint case_start');
  try {
    await fn();
    passed++;
    console.log('PASS ' + name);
  } catch (error) {
    failed++;
    console.error('FAIL ' + name + ': ' + (error as Error).message);
  } finally {
    await db.query('rollback to case_start');
  }
}
await db.query('begin');
try {
  await clock('2026-12-03T10:00:00+05:30');
  await db.query(
    "insert into public.menu_items(id,vendor_id,name,description,category,price,stock,station,minutes,image,configuration)values($1,$2,'Phase II rollback fixture','Never committed to the catalogue','QA',2000,30,'hot',1,'rice',$3)",
    [
      item,
      vendor,
      JSON.stringify([
        {
          id: 'portion',
          name: 'Portion',
          min: 1,
          max: 1,
          options: [
            { id: 'regular', label: 'Regular', price: 0, default: true },
            { id: 'large', label: 'Large', price: 500, minutes: 1, units: 1 },
          ],
        },
      ]),
    ],
  );
  const lines = [{ item_id: item, quantity: 1, price: 2000, options: ['regular'] }];
  const reserve = (overrides: Record<string, unknown> = {}) =>
    rpc('reserve', {
      lines,
      slot: '2026-12-03T10:30:00+05:30',
      idempotency: randomUUID(),
      ...overrides,
    });
  await test('Configured price tampering is rejected by the actual admission function', async () => {
    await expectReject(
      () => reserve({ lines: [{ item_id: item, quantity: 1, price: 1, options: ['large'] }] }),
      /PRICE_CHANGED/,
    );
  });
  await test('Unknown or disabled choices are rejected', async () => {
    await expectReject(
      () =>
        reserve({ lines: [{ item_id: item, quantity: 1, price: 2000, options: ['invented'] }] }),
      /INVALID_CUSTOMIZATION/,
    );
  });
  await test('Variant inventory and immutable configured snapshot survive reserve/cancel exactly', async () => {
    const order = await reserve({
      lines: [{ item_id: item, quantity: 1, price: 2500, options: ['large'] }],
    });
    assert.equal(order.total, 2500);
    assert.equal(order.items[0].stock_quantity, 2);
    assert.deepEqual(order.items[0].option_names, ['Large']);
    await rpc('cancel', { order_id: order.id });
    await db.query('reset role');
    const {
      rows: [row],
    } = await db.query('select stock from public.menu_items where id=$1', [item]);
    assert.equal(row.stock, 30);
  });
  await test('Different configurations stay distinct with one conserved per-item ledger event', async () => {
    const order = await reserve({
      lines: [...lines, { item_id: item, quantity: 1, price: 2500, options: ['large'] }],
    });
    assert.equal(order.items.length, 2);
    assert.equal(order.total, 4500);
    await rpc('cancel', { order_id: order.id });
    await db.query('reset role');
    const {
      rows: [row],
    } = await db.query('select stock from public.menu_items where id=$1', [item]);
    assert.equal(row.stock, 30);
  });
  await test('Cart nonce replay cannot double-add and changed-payload reuse is rejected', async () => {
    const request = { request_id: randomUUID(), clear: true };
    await rpc('cart_update', request);
    const add = {
      request_id: randomUUID(),
      changes: [{ item_id: item, options: ['regular'], delta: 2 }],
    };
    const first = await rpc('cart_update', add);
    const repeat = await rpc('cart_update', add);
    assert.equal(first[0].quantity, 2);
    assert.deepEqual(repeat, first);
    await expectReject(
      () =>
        rpc('cart_update', {
          ...add,
          changes: [{ item_id: item, options: ['regular'], delta: 1 }],
        }),
      /IDEMPOTENCY_MISMATCH/,
    );
  });
  await test('A failed combination add rolls back every component', async () => {
    await rpc('cart_update', { request_id: randomUUID(), clear: true });
    await expectReject(
      () =>
        rpc('cart_update', {
          request_id: randomUUID(),
          changes: [
            { item_id: item, options: ['regular'], delta: 1 },
            { item_id: randomUUID(), options: [], delta: 1 },
          ],
        }),
      /ITEM_UNAVAILABLE/,
    );
    await db.query('reset role');
    const {
      rows: [row],
    } = await db.query('select lines from public.carts where user_id=$1', [student]);
    assert.deepEqual(row.lines, []);
  });
  await test('Quantity remains bounded across distinct configurations', async () => {
    await rpc('cart_update', { request_id: randomUUID(), clear: true });
    await rpc('cart_update', {
      request_id: randomUUID(),
      changes: [{ item_id: item, options: ['regular'], delta: 8 }],
    });
    await expectReject(
      () =>
        rpc('cart_update', {
          request_id: randomUUID(),
          changes: [{ item_id: item, options: ['large'], delta: 3 }],
        }),
      /INVALID_QUANTITY/,
    );
  });
  await test('Rewards welcome grant is auditable and cannot be claimed twice', async () => {
    const first = await rpc('rewards_claim');
    const second = await rpc('rewards_claim');
    assert.equal(second.balance, first.balance);
    assert.equal(
      second.history.filter((event: { kind: string }) => event.kind === 'WELCOME').length,
      1,
    );
  });
  await test('Reward holds, duplicate signed payment and cancellation conserve the balance', async () => {
    const before = await rpc('rewards_claim');
    const order = await reserve({ reward_points: 100 });
    assert.equal(order.subtotal, 2000);
    assert.equal(order.total, 1900);
    assert.equal((await rpc('rewards')).reserved, before.reserved + 100);
    await rpc('pay', { order_id: order.id, outcome: 'success' });
    await rpc('pay', { order_id: order.id, outcome: 'success' });
    assert.equal((await rpc('rewards')).balance, before.balance - 100);
    await rpc('cancel', { order_id: order.id });
    assert.equal((await rpc('rewards')).balance, before.balance);
    assert.equal((await rpc('rewards')).reserved, before.reserved);
  });
  await test('Rewards limit and available balance are checked in the reservation transaction', async () => {
    await rpc('rewards_claim');
    await expectReject(() => reserve({ reward_points: 100000 }), /REWARDS_UNAVAILABLE/);
    await db.query('reset role');
    await db.query('update private.reward_accounts set balance=0,reserved=0 where user_id=$1', [
      student,
    ]);
    await expectReject(() => reserve({ reward_points: 100 }), /REWARDS_BALANCE/);
  });
  await test('Kitchen collection earns only once from the simulated paid amount', async () => {
    const before = await rpc('rewards_claim');
    const order = await reserve();
    await rpc('pay', { order_id: order.id, outcome: 'success' });
    await rpc('advance', { order_id: order.id, status: 'ACCEPTED' }, kitchen);
    await clock('2026-12-03T10:29:00+05:30');
    await rpc('advance', { order_id: order.id, status: 'PREPARING' }, kitchen);
    await db.query('reset role');
    const { rows: jobs } = await db.query(
      'select id from public.preparation_jobs where order_id=$1',
      [order.id],
    );
    for (const job of jobs) await rpc('job', { order_id: order.id, job_id: job.id }, kitchen);
    await rpc('advance', { order_id: order.id, status: 'READY' }, kitchen);
    const pass = await rpc('pass', { order_id: order.id });
    await rpc('redeem', { credential: pass.secret }, pickup);
    assert.equal((await rpc('rewards')).balance, before.balance + 40);
    await expectReject(
      () => rpc('redeem', { credential: pass.secret }, pickup),
      /ALREADY_COLLECTED/,
    );
    assert.equal((await rpc('rewards')).balance, before.balance + 40);
  });
  await test('Before-opening high-budget QuickPick returns genuine 09:10 collection at 08:21', async () => {
    await clock('2026-12-03T08:21:00+05:30');
    const result = await rpc('quickpick', { minutes: 60, budget: 100000 });
    assert.ok(result.candidates.length > 0);
    assert.ok(
      result.candidates.every(
        (candidate: { slot: string }) =>
          new Date(candidate.slot).getTime() <= new Date('2026-12-03T09:21:00+05:30').getTime(),
      ),
    );
  });
  await test('Closed day and too-short break yield honest distinct explanations', async () => {
    await clock('2026-12-06T10:00:00+05:30');
    assert.equal((await rpc('quickpick', { minutes: 60, budget: 100000 })).reason, 'CLOSED');
    await clock('2026-12-03T08:21:00+05:30');
    assert.equal(
      (await rpc('quickpick', { minutes: 20, budget: 100000 })).reason,
      'BREAK_TOO_SHORT',
    );
  });
  await test('Group options follow business time; legacy code remains valid and peer data private', async () => {
    const options = await rpc('group_options');
    const group = await rpc('group_create', { slot: options.options[0] });
    assert.match(group.code, /^[A-F0-9]{16}$/);
    assert.equal(group.is_owner, true);
    const result = await rpc('group_get', { code: '  ' + group.code.toLowerCase() + '  ' });
    assert.equal(result.code, group.code);
    assert.ok(!('user_id' in result));
  });
  await test('Student cannot change campaigns or read another rewards ledger', async () => {
    await expectReject(
      () => rpc('reward_campaign', { campaign_id: '50000000-0000-4000-8000-000000000001' }),
      /MANAGER_REQUIRED/,
    );
    await rpc('rewards_claim');
    const { rows } = await db.query('select * from public.reward_ledger where user_id<>$1', [
      student,
    ]);
    assert.equal(rows.length, 0);
  });
  await test('Group dates outside ten minutes to two hours are rejected against the business clock', async () => {
    await expectReject(
      () => rpc('group_create', { slot: '2026-12-03T10:05:00+05:30' }),
      /GROUP_WINDOW_RANGE/,
    );
    await expectReject(
      () => rpc('group_create', { slot: '2026-12-03T12:05:00+05:30' }),
      /GROUP_WINDOW_RANGE/,
    );
  });
  await test('Expired invitation and closed owner invitation cannot admit another student', async () => {
    const options = await rpc('group_options');
    const g = await rpc('group_create', { slot: options.options[0] });
    await rpc('group_close', { code: g.code });
    await expectReject(() => rpc('group_join', { code: g.code }), /GROUP_NOT_FOUND_OR_EXPIRED/);
    const another = await rpc('group_create', { slot: options.options[1] });
    await clock('2026-12-03T11:01:00+05:30');
    await expectReject(
      () => rpc('group_join', { code: another.code }),
      /GROUP_NOT_FOUND_OR_EXPIRED/,
    );
  });
  await test('Expired reward hold releases only reserved credits, without a fake refund grant', async () => {
    const before = await rpc('rewards_claim');
    const o = await reserve({ reward_points: 100 });
    await clock(new Date(new Date(o.expires_at).getTime() + 1000).toISOString());
    await rpc('sweep');
    const after = await rpc('rewards');
    assert.equal(after.balance, before.balance);
    assert.equal(after.reserved, before.reserved);
    assert.equal(
      after.history.filter(
        (e: { order_id: string; kind: string }) => e.order_id === o.id && e.kind === 'RELEASE',
      ).length,
      1,
    );
  });
  await test('Prepared-food disposal restores redeemed credits without restocking perishable food', async () => {
    const before = await rpc('rewards_claim');
    const o = await reserve({ reward_points: 100 });
    await rpc('pay', { order_id: o.id, outcome: 'success' });
    await rpc('advance', { order_id: o.id, status: 'ACCEPTED' }, kitchen);
    await clock('2026-12-03T10:29:00+05:30');
    await rpc('advance', { order_id: o.id, status: 'PREPARING' }, kitchen);
    await rpc(
      'dispose',
      { order_id: o.id, reason: 'Rollback fixture prepared food disposal' },
      operator,
    );
    assert.equal((await rpc('rewards')).balance, before.balance);
    await db.query('reset role');
    const {
      rows: [row],
    } = await db.query('select stock from public.menu_items where id=$1', [item]);
    assert.equal(row.stock, 29);
  });
  await test('Batch cancellation stops new admission and preserves an existing held order', async () => {
    const b = await rpc(
      'batch_create',
      {
        item_id: item,
        title: 'Rollback cancellation batch',
        quantity_cap: 4,
        walk_in_stock: 1,
        collection_start: '2026-12-03T10:30:00+05:30',
        collection_end: '2026-12-03T10:50:00+05:30',
      },
      operator,
    );
    const o = await rpc('drop_order', {
      batch_id: b.id,
      price: 2000,
      slot: '2026-12-03T10:30:00+05:30',
      idempotency: randomUUID(),
    });
    await rpc(
      'batch_cancel',
      { batch_id: b.id, reason: 'Rollback batch cancellation test' },
      operator,
    );
    await expectReject(
      () =>
        rpc('drop_order', {
          batch_id: b.id,
          price: 2000,
          slot: '2026-12-03T10:35:00+05:30',
          idempotency: randomUUID(),
        }),
      /BATCH_UNAVAILABLE/,
    );
    await db.query('reset role');
    const {
      rows: [row],
    } = await db.query('select status from public.orders where id=$1', [o.id]);
    assert.equal(row.status, 'HELD');
  });
  await test('Campus configuration rejects students and foreign-vendor targets', async () => {
    await expectReject(
      () => rpc('campus_settings', { vendor_id: vendor, reason: 'Unauthorized student attempt' }),
      /ADMIN_REQUIRED/,
    );
    await expectReject(
      () =>
        rpc(
          'campus_capacity',
          { vendor_id: randomUUID(), reason: 'Foreign vendor target' },
          campusAdmin,
        ),
      /VENDOR_SCOPE/,
    );
  });
  await test('Scenario setup is operator-only, additive and idempotent', async () => {
    const p = {
      scenario: 'breakfast',
      base: '2026-12-07T10:00:00+05:30',
      request_id: randomUUID(),
    };
    await expectReject(() => rpc('demo_scenario', p), /DEMO_ONLY/);
    const a = await rpc('demo_scenario', p, operator),
      b = await rpc('demo_scenario', p, operator);
    assert.deepEqual(a, b);
    assert.equal(a.items.length, 4);
    await db.query('reset role');
    const {
      rows: [row],
    } = await db.query(
      'select count(*)::int count from private.scenario_runs where request_id=$1',
      [p.request_id],
    );
    assert.equal(row.count, 1);
  });
  await test('Campus role changes are scoped, audited and cannot self-escalate or grant operator', async () => {
    const overview = await rpc('campus_overview', {}, campusAdmin);
    assert.ok(overview.members.length > 0);
    await expectReject(
      () =>
        rpc('campus_role', {
          user_id: student,
          role: 'manager',
          vendor_id: vendor,
          reason: 'Student escalation attempt',
        }),
      /ADMIN_REQUIRED/,
    );
    await expectReject(
      () =>
        rpc(
          'campus_role',
          {
            user_id: student,
            role: 'operator',
            vendor_id: vendor,
            reason: 'Forbidden operator grant',
          },
          campusAdmin,
        ),
      /ROLE_SCOPE/,
    );
    await rpc(
      'campus_role',
      {
        user_id: student,
        role: 'pickup',
        vendor_id: vendor,
        reason: 'Rollback authorized role assignment',
      },
      campusAdmin,
    );
    await db.query('reset role');
    const {
      rows: [row],
    } = await db.query('select role,vendor_id from public.memberships where user_id=$1', [student]);
    assert.equal(row.role, 'pickup');
    assert.equal(row.vendor_id, vendor);
  });
  await test('Repeated QuickPick checks do not consume rate allowance for internal offers', async () => {
    await db.query('reset role');
    const counter = async () =>
      Number(
        (
          await db.query(
            "select coalesce(sum(count),0)count from private.rate_limits where actor=$1 and operation='offers'and window_start=date_trunc('minute',statement_timestamp())",
            [student],
          )
        ).rows[0].count,
      );
    const before = await counter();
    for (let i = 0; i < 6; i++) {
      const result = await rpc('quickpick', { minutes: 60, budget: 100000 });
      assert.ok(Array.isArray(result.candidates));
    }
    await db.query('reset role');
    assert.equal(await counter(), before);
  });
  await test('Newly received notifications remain newest when business time moves backwards', async () => {
    await rpc('preference_details', { dietary: 'all', break_minutes: 20, reminders: true });
    await clock('2026-12-07T10:00:00+05:30');
    const future = await reserve({ slot: '2026-12-07T10:30:00+05:30' });
    await rpc('pay', { order_id: future.id, outcome: 'success' });
    await rpc('advance', { order_id: future.id, status: 'ACCEPTED' }, kitchen);
    await clock('2026-12-03T10:00:00+05:30');
    const recent = await reserve();
    await rpc('pay', { order_id: recent.id, outcome: 'success' });
    await rpc('advance', { order_id: recent.id, status: 'ACCEPTED' }, kitchen);
    await db.query('reset role');
    const {
      rows: [row],
    } = await db.query(
      'select order_id from public.notifications where user_id=$1 order by recorded_at desc,created_at desc limit 1',
      [student],
    );
    assert.equal(row.order_id, recent.id);
  });
  await test('Capacity visibility is scoped and uses bounded actual allocated resources', async () => {
    await expectReject(() => rpc('capacity_summary'), /MANAGER_REQUIRED/);
    await reserve();
    const summary = await rpc('capacity_summary', {}, operator);
    assert.ok(summary.length > 0);
    assert.ok(summary.some((r: { booked_peak: number }) => r.booked_peak > 0));
    assert.ok(
      summary.every(
        (r: { booked_peak: number; parallel: number; digital_left: number }) =>
          r.booked_peak <= r.parallel && r.digital_left >= 0,
      ),
    );
  });
  await test('Merchant issue resolution is audited and cannot bypass refund or order-state transitions', async () => {
    const o = await reserve();
    await rpc('pay', { order_id: o.id, outcome: 'success' });
    await rpc('feedback', {
      order_id: o.id,
      message: 'Rollback fixture issue for operational review',
    });
    await db.query('reset role');
    const {
      rows: [f],
    } = await db.query('select id from public.feedback where order_id=$1', [o.id]);
    await expectReject(
      () => rpc('merchant_issue', { issue_id: f.id, reason: 'Unauthorized student closure' }),
      /MANAGER_REQUIRED/,
    );
    await rpc(
      'merchant_issue',
      { issue_id: f.id, reason: 'Rollback authorized resolution' },
      operator,
    );
    await db.query('reset role');
    const {
      rows: [state],
    } = await db.query(
      'select f.resolved,o.payment,o.status from public.feedback f join public.orders o on o.id=f.order_id where f.id=$1',
      [f.id],
    );
    assert.equal(state.resolved, true);
    assert.equal(state.payment, 'SUCCEEDED');
    assert.equal(state.status, 'CONFIRMED');
  });
  await test('Partner schedule reductions preserve an existing future checkout commitment', async () => {
    await reserve();
    await expectReject(
      () =>
        rpc(
          'settings',
          {
            paused: false,
            open_minute: 660,
            close_minute: 1050,
            working_days: [1, 2, 3, 4, 5, 6],
            holidays: [],
            max_ready_hold_minutes: 30,
          },
          operator,
        ),
      /CAPACITY_COMMITTED/,
    );
  });
  await test('Cart revisions increase on mutation and checkout clear, but not on nonce replay', async () => {
    await rpc('cart_update', { request_id: randomUUID(), clear: true });
    await db.query('reset role');
    const version = async () =>
      Number(
        (await db.query('select revision from public.carts where user_id=$1', [student])).rows[0]
          .revision,
      );
    const start = await version();
    const request = {
      request_id: randomUUID(),
      changes: [{ item_id: item, options: ['regular'], delta: 1 }],
    };
    await rpc('cart_update', request);
    await db.query('reset role');
    const added = await version();
    assert.equal(added, start + 1);
    await rpc('cart_update', request);
    await db.query('reset role');
    assert.equal(await version(), added);
    const o = await reserve();
    await rpc('pay', { order_id: o.id, outcome: 'success' });
    await db.query('reset role');
    assert.ok((await version()) > added);
    const {
      rows: [row],
    } = await db.query('select lines from public.carts where user_id=$1', [student]);
    assert.deepEqual(row.lines, []);
  });
} finally {
  await db.query('rollback');
  await db.end();
}
console.log(`${passed} passed, ${failed} failed. All Phase II fixture data rolled back.`);
if (failed) process.exitCode = 1;
