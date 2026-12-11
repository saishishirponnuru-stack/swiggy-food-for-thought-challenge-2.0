import { chromium, expect } from '@playwright/test';
import fs from 'node:fs';
import pg from 'pg';
const origin = 'http://127.0.0.1:5173',
  browser = await chromium.launch(),
  page = await browser.newPage({ serviceWorkers: 'block' }),
  result = { at: new Date(), errors: [], failures: [], badResponses: [] };
page.on('pageerror', (e) => result.errors.push(e.message));
page.on('console', (e) => {
  if (e.type() === 'error') result.errors.push(e.text());
});
page.on('requestfailed', (r) =>
  result.failures.push({ path: new URL(r.url()).pathname, error: r.failure()?.errorText }),
);
page.on('response', (r) => {
  if (r.status() >= 400) result.badResponses.push([new URL(r.url()).pathname, r.status()]);
});
const db = new pg.Client({
  connectionString: 'postgresql://postgres:postgres@127.0.0.1:56322/postgres',
});
try {
  await db.connect();
  await page.goto(origin + '/login');
  await page.getByLabel('Demo email').fill('phase2b@campus.test');
  await page.getByLabel('Password', { exact: true }).fill('CampusDemo!2026');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.waitForURL('**/profile');
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await cdp.send('Network.clearBrowserCache');
  const scripts = new Set();
  let scriptBytes = 0;
  cdp.on('Network.responseReceived', (e) => {
    if (e.type === 'Script') scripts.add(e.requestId);
  });
  cdp.on('Network.loadingFinished', (e) => {
    if (scripts.has(e.requestId)) scriptBytes += e.encodedDataLength;
  });
  await cdp.send('Performance.enable');
  const response = await page.goto(origin + '/food/budget?budget=80');
  await page.waitForFunction(() => performance.getEntriesByName('campus-interactive').length > 0);
  await page.evaluate(() =>
    Promise.all(
      [...document.images]
        .filter((i) => i.loading !== 'lazy' || i.getBoundingClientRect().top < innerHeight)
        .map((i) => i.decode().catch(() => {})),
    ),
  );
  result.routeTiming = response.headers()['server-timing'];
  result.load = await page.evaluate(() => {
    const n = performance.getEntriesByType('navigation')[0],
      resources = performance.getEntriesByType('resource');
    const sum = (filter) => resources.filter(filter).reduce((s, r) => s + r.transferSize, 0);
    return {
      ttfbMs: n.responseStart,
      domContentLoadedMs: n.domContentLoadedEventEnd,
      interactiveMs: performance.getEntriesByName('campus-interactive')[0].startTime,
      responseEndToMountMs:
        performance.getEntriesByName('campus-interactive')[0].startTime - n.responseEnd,
      jsBytes: sum((r) => new URL(r.name).pathname.endsWith('.js')),
      imageBytes: sum((r) => r.initiatorType === 'img'),
    };
  });
  result.load.scriptRequests = scripts.size;
  result.load.jsBytes = scriptBytes;
  const readMetrics = async () =>
    Object.fromEntries(
      (await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]),
    );
  const initial = await readMetrics();
  const dataCalls = [];
  page.on('request', (r) => {
    if (r.url().includes('__data.json')) dataCalls.push(new URL(r.url()).pathname);
  });
  result.chipMs = [];
  for (const budget of [30, 50, 60, 80, 100, 150, 40, 80]) {
    const chip = page
      .locator('.quick-budget')
      .getByRole('link', { name: '₹' + budget, exact: true });
    const start = performance.now();
    await chip.click();
    await expect(page.locator('.quick-budget [aria-current=true]')).toHaveText('₹' + budget);
    result.chipMs.push(Math.round(performance.now() - start));
  }
  const final = await readMetrics();
  result.chipRouteReads = dataCalls.length;
  result.chipLayout = {
    count: final.LayoutCount - initial.LayoutCount,
    layoutMs: 1000 * (final.LayoutDuration - initial.LayoutDuration),
    styleMs: 1000 * (final.RecalcStyleDuration - initial.RecalcStyleDuration),
  };
  const get = await page.request.get(origin + '/api/cart'),
    lines = await get.json(),
    item = '30000000-0000-4000-8000-000000000001';
  const options = [];
  const mutate = async (delta) => {
    const started = performance.now();
    const r = await page.request.post(origin + '/api/cart', {
      headers: { Origin: origin },
      data: { request_id: crypto.randomUUID(), changes: [{ item_id: item, options, delta }] },
    });
    if (!r.ok()) throw Error('Cart mutation ' + r.status());
    return {
      ms: Math.round(performance.now() - started),
      serverTiming: r.headers()['server-timing'],
    };
  };
  result.cartAdd = await mutate(1);
  result.cartUndo = await mutate(-1);
  assertCart(await (await page.request.get(origin + '/api/cart')).json(), lines);
  const uid = (await db.query("select id from auth.users where email='phase2b@campus.test'"))
    .rows[0].id;
  await db.query('begin');
  await db.query('set local role authenticated');
  await db.query("select set_config('request.jwt.claim.sub',$1,true)", [uid]);
  result.sqlMs = {};
  for (const [key, sql] of Object.entries({
    catalogue:
      "select * from public.menu_items where vendor_id='10000000-0000-4000-8000-000000000001' and active and not internal_fixture order by sort",
    scheduler: 'select public.campus_api(\'quickpick\',\'{"minutes":10,"budget":8000}\'::jsonb)',
  })) {
    const r = await db.query('explain (analyze,format json) ' + sql);
    result.sqlMs[key] = r.rows[0]['QUERY PLAN'][0]['Execution Time'];
  }
  await db.query('rollback');
  const route = await page.goto(origin + '/orders');
  await expect(page.getByText('Live updates', { exact: true })).toBeVisible();
  const start = dataCalls.length;
  await page.waitForTimeout(16000);
  result.idleRealtime = {
    intervalSeconds: 16,
    dataReads: dataCalls.length - start,
    routeTiming: route.headers()['server-timing'],
  };
  fs.writeFileSync('docs/qa/phase-iii/profile.json', JSON.stringify(result, null, 2));
  console.log(result);
} finally {
  await db.end();
  await browser.close();
}
function assertCart(current, before) {
  if (JSON.stringify(current) !== JSON.stringify(before))
    throw Error('Cart failed to return to its starting lines');
}
