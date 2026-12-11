import assert from 'node:assert/strict';
import 'dotenv/config';
import pg from 'pg';
import { randomUUID } from 'node:crypto';
if (process.env.SUPABASE_URL !== 'http://127.0.0.1:56321' || process.env.DEMO_MODE !== 'true')
  throw Error('Dedicated local demo required.');
const db = new pg.Client({
  connectionString: 'postgresql://postgres:postgres@127.0.0.1:56322/postgres',
});
await db.connect();
const query = async (sql, params = []) => (await db.query(sql, params)).rows;
try {
  await query('begin');
  const users = await query(
    "select email,id from auth.users where email in ('operator@campus.test','walkthrough@campus.test')",
  );
  async function rpc(role, action, payload = {}) {
    await query('set local role authenticated');
    await query("select set_config('request.jwt.claim.sub',$1,true)", [
      users.find((u) => u.email === role + '@campus.test').id,
    ]);
    const [r] = await query('select public.campus_api($1,$2::jsonb) v', [
      action,
      JSON.stringify(payload),
    ]);
    await query('reset role');
    if (r.v?.error) throw Error(r.v.error);
    return r.v;
  }
  const base = '2026-12-07T10:00:00+05:30';
  const activate = () =>
    rpc('operator', 'demo_scenario', { scenario: 'drop', base, request_id: randomUUID() });
  const campaigns = () =>
    query(
      "select id from public.food_batches where recording_key like '2026-12-07:%' or (item_id='60000000-0000-4000-8000-000000000004' and collection_start=$1::timestamptz+interval '30 minutes') order by id",
      [base],
    );
  await activate();
  const initial = await campaigns();
  await activate();
  assert.deepEqual(await campaigns(), initial);
  assert.ok(initial.length >= 4);
  console.log('PASS Two distinct scenario activations retain the same campaign IDs');
  const cards = await rpc('walkthrough', 'drop_list');
  assert.ok(cards.some((c) => c.title === 'Filter coffee break'));
  assert.ok(
    cards.every((c) => !c.internal_fixture && Date.parse(c.collection_end) > Date.parse(base)),
  );
  const past = await rpc('walkthrough', 'drop_list', { view: 'past' });
  assert.ok(
    past.length &&
      past.every((c) => !c.internal_fixture && Date.parse(c.collection_end) <= Date.parse(base)),
  );
  console.log(
    'PASS Active and historical campaigns are separated before limiting; neither includes QA campaigns',
  );
  const menu = await query(
    "select id from public.menu_items where vendor_id='10000000-0000-4000-8000-000000000001' and active and not internal_fixture and (name like 'Demo · %' or category='QA')",
  );
  assert.equal(menu.length, 0);
  console.log('PASS Internal scenario dishes are absent from ordinary catalogue selection');
  await rpc('operator', 'demo_clock', { command: 'freeze' });
  const before = await rpc('walkthrough', 'clock');
  await rpc('operator', 'demo_clock', { command: '5' });
  const after = await rpc('walkthrough', 'clock');
  assert.equal(Date.parse(after.now) - Date.parse(before.now), 300000);
  assert.ok(after.frozen && after.revision !== before.revision);
  console.log(
    'PASS Frozen advancement changes the authoritative revision and exactly five business minutes',
  );
  const options = await rpc('walkthrough', 'group_options');
  const slot = Array.isArray(options) ? options[0] : options.options?.[0];
  assert.ok(slot, 'working-date group option');
  const invitation = await rpc('walkthrough', 'group_create', { slot });
  const [g] = await query('select id,expires_at from public.groups where code=$1', [
    invitation.code,
  ]);
  assert.ok(g);
  await rpc('operator', 'demo_clock', {
    base: new Date(+new Date(g.expires_at) + 60000).toISOString(),
  });
  await rpc('operator', 'demo_clock', { base });
  const [expired] = await query(
    'select expires_at<=private.demo_now() expired from public.groups where id=$1',
    [g.id],
  );
  assert.equal(expired.expired, true);
  console.log('PASS An expired private group invitation stays expired after a rewind');
} finally {
  await query('rollback');
  await db.end();
}
