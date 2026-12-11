import { test, expect, type Page, type BrowserContext } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
const dosa = '30000000-0000-4000-8000-000000000001',
  rice = '30000000-0000-4000-8000-000000000010';
let operator: BrowserContext;
async function login(page: Page, name = 'phase2a') {
  await page.goto('/login');
  await page.getByLabel('Demo email').fill(`${name}@campus.test`);
  await page.getByLabel('Password', { exact: true }).fill('CampusDemo!2026');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.waitForURL('**/profile');
}
async function action(page: Page, name: string, payload: Record<string, unknown> = {}) {
  const response = await page.request.post('/api/action', {
    data: { action: name, payload },
    headers: { Origin: new URL(page.url()).origin },
  });
  const result = await response.json();
  expect(response.ok(), JSON.stringify(result)).toBe(true);
  return result;
}
async function clock(base = '2026-12-03T10:00:00+05:30') {
  const r = await operator.request.post('/api/action', {
    data: { action: 'demo_clock', payload: { base } },
    headers: { Origin: process.env.TEST_URL ?? 'http://127.0.0.1:5173' },
  });
  expect(r.ok()).toBe(true);
}
async function clear(page: Page) {
  const r = await page.request.post('/api/cart', {
    data: { request_id: crypto.randomUUID(), clear: true },
    headers: { Origin: new URL(page.url()).origin },
  });
  expect(r.ok()).toBe(true);
}
async function canonical(page: Page) {
  return (await page.request.get('/api/cart')).json();
}
async function capture(page: Page, name: string) {
  await page.screenshot({ path: `docs/qa/phase-ii/verified/${name}.png`, fullPage: true });
}
test.beforeAll(async ({ browser }) => {
  fs.mkdirSync('docs/qa/phase-ii/verified', { recursive: true });
  operator = await browser.newContext();
  const p = await operator.newPage();
  await login(p, 'operator');
});
test.beforeEach(async () => {
  await clock();
});
test.afterAll(async () => {
  await clock();
  await operator.close();
});

test('all eight responsive widths load the new food identity and images without overflow or axe errors', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  for (const width of [360, 390, 430, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Less waiting. More break.' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page
      .locator('img')
      .evaluateAll((images) => images.forEach((i) => ((i as HTMLImageElement).loading = 'eager')));
    await expect
      .poll(() =>
        page
          .locator('img')
          .evaluateAll((images) =>
            images.every(
              (i) => (i as HTMLImageElement).complete && (i as HTMLImageElement).naturalWidth > 0,
            ),
          ),
      )
      .toBe(true);
    const axe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(axe.violations).toEqual([]);
    await page.screenshot({
      path: `docs/qa/phase-ii/verified/home-${width}.png`,
      fullPage: width === 390 || width === 1440,
    });
  }
  expect(errors).toEqual([]);
});
test('search handles aliases and typos; category, price and dietary filters constrain the actual catalogue', async ({
  page,
}) => {
  await page.goto('/explore');
  const menu = page.locator('#menu');
  await page.getByLabel('Search food').fill('dosai');
  await expect(menu.getByRole('heading', { name: 'Plain dosa', exact: true })).toBeVisible();
  await expect(menu.getByRole('heading', { name: 'Samosa pair', exact: true })).toHaveCount(0);
  await page.getByLabel('Search food').fill('dosaa');
  await expect(menu.getByRole('heading', { name: 'Plain dosa', exact: true })).toBeVisible();
  await page.getByLabel('Search food').fill('');
  await menu.getByRole('button', { name: 'Drinks', exact: true }).click();
  await page.getByLabel('Maximum price').selectOption('30');
  await page.getByLabel('Dietary choice', { exact: true }).selectOption('veg');
  await expect(menu.getByRole('heading', { name: 'Ginger chai', exact: true })).toBeVisible();
  expect(await menu.locator('.food-card').count()).toBeGreaterThan(0);
});
test('ADD becomes a stepper; rapid deltas, route navigation, reload and another tab preserve exact quantities', async ({
  page,
  context,
}) => {
  await login(page);
  await clear(page);
  await page.goto('/explore');
  const card = page
    .locator('#menu .food-card')
    .filter({ has: page.getByRole('heading', { name: 'Plain dosa', exact: true }) });
  await card.getByRole('button', { name: 'Add Plain dosa', exact: true }).click();
  await expect(card.locator('output')).toHaveText('1');
  await card
    .getByRole('button', { name: 'Add one Plain dosa', exact: true })
    .click({ clickCount: 4, delay: 50 });
  await expect(card.locator('output')).toHaveText('5');
  await card
    .getByRole('button', { name: 'Remove one Plain dosa', exact: true })
    .click({ clickCount: 2, delay: 50 });
  await expect(card.locator('output')).toHaveText('3');
  await expect
    .poll(
      async () =>
        (await canonical(page)).find((l: { item_id: string }) => l.item_id === dosa)?.quantity,
    )
    .toBe(3);
  await page.getByRole('link', { name: 'View cart', exact: true }).click();
  await expect(page).toHaveURL(/\/cart$/);
  await expect(page.locator('output')).toHaveText('3');
  await page.reload();
  await expect(page.locator('output')).toHaveText('3');
  const other = await context.newPage();
  await other.goto('/explore');
  const second = other
    .locator('#menu .food-card')
    .filter({ has: other.getByRole('heading', { name: 'Plain dosa', exact: true }) });
  await second.getByRole('button', { name: 'Add one Plain dosa', exact: true }).click();
  await expect(page.locator('output')).toHaveText('4');
  await other.close();
  await capture(page, 'cart-shared');
  await page.getByRole('button', { name: 'Clear cart', exact: true }).click();
  await page.getByRole('button', { name: 'Yes, clear cart' }).click();
  await expect(
    page.getByRole('heading', { name: 'Your next break starts with a bite.' }),
  ).toBeVisible();
  await page.goto('/explore');
  await expect(page.getByRole('link', { name: 'View cart', exact: true })).toHaveCount(0);
  await expect.poll(async () => (await canonical(page)).length).toBe(0);
});
test('configured portion persists to cart and one real order, with accurate server bill and cancellation', async ({
  page,
}) => {
  await login(page);
  await clear(page);
  await clock('2026-12-03T12:00:00+05:30');
  await page.goto(`/vendor/campus-canteen?item=${rice}`);
  await page.getByLabel('Large', { exact: false }).check();
  await page.getByRole('button', { name: /Add to my cart/ }).click();
  await expect.poll(async () => (await canonical(page))[0]?.options).toContain('large');
  await page.goto('/cart');
  await expect(page.getByText('Large portion', { exact: false })).toBeVisible();
  await capture(page, 'configured-cart');
  await page.getByRole('link', { name: 'Choose pickup window' }).click();
  const request = page.waitForResponse(
    (r) => r.url().endsWith('/api/action') && r.request().postDataJSON()?.action === 'reserve',
  );
  await page.getByRole('button', { name: 'Reserve for demo payment' }).dblclick();
  const result = await (await request).json();
  await page.waitForURL('**/orders/*');
  expect(result.items[0].options).toContain('large');
  expect(result.total).toBe(result.items[0].price);
  await expect(page.getByText('Large portion', { exact: false })).toBeVisible();
  await capture(page, 'configured-order');
  await page.getByRole('button', { name: 'Cancel order', exact: true }).click();
  await expect(page.getByText('CANCELLED', { exact: true })).toBeVisible();
});
test('an unconfirmed cart update survives reload and replays the same nonce exactly once', async ({
  page,
}) => {
  await login(page, 'phase2b');
  await clear(page);
  await page.goto('/explore');
  let attempts = 0;
  const nonces: string[] = [];
  page.on('request', (request) => {
    if (request.url().endsWith('/api/cart') && request.method() === 'POST')
      nonces.push(request.postDataJSON().request_id);
  });
  await page.route('**/api/cart', async (route) => {
    if (route.request().method() === 'POST' && attempts++ < 2) {
      await route.abort('failed');
      return;
    }
    await route.continue();
  });
  const card = page
    .locator('#menu .food-card')
    .filter({ has: page.getByRole('heading', { name: 'Plain dosa', exact: true }) });
  await card.getByRole('button', { name: 'Add Plain dosa', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Cart update is unconfirmed');
  await page.unroute('**/api/cart');
  await page.reload();
  await expect
    .poll(
      async () =>
        (await canonical(page)).find((line: { item_id: string }) => line.item_id === dosa)
          ?.quantity,
    )
    .toBe(1);
  await expect(card.locator('output')).toHaveText('1');
  expect(nonces.length).toBeGreaterThanOrEqual(3);
  expect(new Set(nonces).size).toBe(1);
  await clear(page);
});
test('QuickPick accepts the reported high budget before opening and explains infeasible short and closed-day breaks', async ({
  page,
}) => {
  await login(page);
  await clock('2026-12-03T08:21:00+05:30');
  await page.goto('/food/quickpick?minutes=60&budget=1000');
  await expect(page.getByRole('heading', { name: /options for this break/ })).toBeVisible();
  await expect(page.getByLabel('Budget · ₹')).toHaveValue('1000');
  await capture(page, 'quickpick-feasible');
  await page.goto('/food/quickpick?minutes=20&budget=1000');
  await expect(
    page.getByText('Your break ends before the earliest available collection. Try a longer break.'),
  ).toBeVisible();
  await clock('2026-12-06T10:00:00+05:30');
  await page.goto('/food/quickpick?minutes=60&budget=1000');
  await expect(page.getByText(/no collection during the next two hours/)).toBeVisible();
  await capture(page, 'quickpick-closed');
});
test('an interrupted reservation response retries the identical nonce and recovers exactly the original order', async ({
  page,
}) => {
  await login(page);
  await clear(page);
  await page.goto(`/vendor/campus-canteen?item=${dosa}`);
  await page.getByRole('button', { name: /Add to my cart/ }).click();
  await expect.poll(async () => (await canonical(page)).length).toBe(1);
  await page.goto('/checkout');
  let lostId = '',
    nonce = '',
    first = true;
  await page.route('**/api/action', async (route) => {
    const body = route.request().postDataJSON();
    if (body.action === 'reserve') {
      if (first) {
        first = false;
        nonce = body.payload.idempotency;
        const response = await route.fetch();
        lostId = (await response.json()).id;
        await route.abort('failed');
        return;
      }
      expect(body.payload.idempotency).toBe(nonce);
    }
    await route.continue();
  });
  await page.getByRole('button', { name: 'Reserve for demo payment' }).click();
  await expect(page.getByRole('alert')).toContainText('response was interrupted');
  await page.getByRole('button', { name: 'Retry same reservation' }).click();
  await expect(page).toHaveURL(new RegExp('/orders/' + lostId + '$'));
  await page.getByRole('button', { name: 'Cancel order', exact: true }).click();
  await expect(page.getByText('CANCELLED', { exact: true })).toBeVisible();
});
test('Budget Builder offers singles and coherent pairs/triples and adds an entire pair atomically', async ({
  page,
}) => {
  await login(page, 'phase2b');
  await clear(page);
  await page.goto('/food/budget?budget=80');
  await expect(page.getByRole('heading', { name: 'Good on their own' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Add this pair' }).first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'Add this meal' }).first()).toBeVisible();
  await page.getByRole('button', { name: 'Add this pair' }).first().click();
  await expect.poll(async () => (await canonical(page)).length).toBe(2);
  const lines = await canonical(page);
  expect(
    lines.reduce(
      (s: number, l: { price: number; quantity: number }) => s + l.price * l.quantity,
      0,
    ),
  ).toBeLessThanOrEqual(8000);
  await page.getByRole('link', { name: 'View cart', exact: true }).click();
  await expect(page.locator('.cart-line')).toHaveCount(2);
  await capture(page, 'budget-pair');
  await clear(page);
});
test('Together uses the exact clipboard code and copied private link across independent accounts; closed and invalid invitations fail gracefully', async ({
  browser,
}) => {
  const a = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] }),
    b = await browser.newContext();
  const p = await a.newPage(),
    q = await b.newPage();
  await login(p);
  await login(q, 'phase2b');
  await p.goto('/together');
  await p.getByRole('button', { name: 'Create private invitation' }).click();
  await p.getByRole('button', { name: 'Copy invitation code' }).click();
  const code = await p.evaluate(() => navigator.clipboard.readText());
  expect(code).toMatch(/^[A-F0-9]{16}$/);
  await q.goto('/together');
  await q.getByLabel('Private group code or link').fill(code);
  await q.getByRole('button', { name: 'Join friends' }).click();
  await expect(q.locator('.group-stats')).toContainText('2 joined');
  expect(await q.locator('body').innerText()).not.toContain('phase2a@campus.test');
  await capture(q, 'together-joined');
  await p.getByRole('button', { name: 'Copy private link' }).click();
  const link = await p.evaluate(() => navigator.clipboard.readText());
  await q.goto('/together');
  await q.getByLabel('Private group code or link').fill(link);
  await q.getByRole('button', { name: 'Join friends' }).click();
  await expect(q.locator('.group-stats')).toContainText('2 joined');
  await p.getByRole('button', { name: 'Close this invitation' }).click();
  await expect(p).toHaveURL(/\/together$/);
  await q.goto(link);
  await expect(q.getByRole('heading', { name: 'This invitation is unavailable.' })).toBeVisible();
  await q.goto('/together');
  await q.getByLabel('Private group code or link').fill('not-valid');
  await q.getByRole('button', { name: 'Join friends' }).click();
  await expect(q.getByRole('alert')).toContainText('16-character');
  await clock();
  await p.goto('/together');
  await p.getByRole('button', { name: 'Create private invitation' }).click();
  await expect(p).toHaveURL(/\/together\/[A-F0-9]{16}$/);
  const expiringCode = new URL(p.url()).pathname.split('/').at(-1)!;
  await clock('2026-12-03T11:01:00+05:30');
  await q.goto(`/together/${expiringCode}`);
  await expect(q.getByRole('heading', { name: 'This invitation is unavailable.' })).toBeVisible();
  await a.close();
  await b.close();
});
test('reward claim, benefit, signed payment and pre-preparation refund use the actual rewards ledger', async ({
  page,
}) => {
  await login(page, 'phase2b');
  await clear(page);
  await page.goto('/rewards');
  const claim = page.getByRole('button', { name: /Claim/ });
  if (await claim.count()) await claim.click();
  const before = await action(page, 'rewards');
  await page.goto(`/vendor/campus-canteen?item=${dosa}`);
  await page.getByRole('button', { name: /Add to my cart/ }).click();
  await expect.poll(async () => (await canonical(page)).length).toBe(1);
  await page.goto('/checkout');
  const benefit = page.getByRole('checkbox', { name: /Use .* Campus credits/ });
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const control = await page.locator('.reward-choice').boundingBox();
    const row = await page.getByText('Food subtotal', { exact: true }).boundingBox();
    expect(control && row && control.y + control.height <= row.y).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.screenshot({ path: 'docs/qa/phase-iii/checkout-' + width + '.png', fullPage: true });
  }
  const totalBefore = await page.locator('.bill-total').innerText();
  await benefit.check();
  await expect(page.locator('.bill-total')).not.toHaveText(totalBefore);
  await page.getByRole('button', { name: 'Reserve for demo payment' }).click();
  await page.waitForURL('**/orders/*');
  const heldUrl = page.url();
  await page.goto('/orders');
  const held = page
    .locator('article')
    .filter({ has: page.locator('a[href="' + new URL(heldUrl).pathname + '"]') });
  await expect(held).toContainText('Awaiting payment');
  await held.getByRole('link', { name: /Continue payment/ }).click();
  await expect(page).toHaveURL(heldUrl);
  await page.getByRole('button', { name: 'Simulate successful payment' }).click();
  await expect(page.getByText('Payment: succeeded', { exact: false })).toBeVisible();
  await capture(page, 'rewards-order');
  await page.getByRole('button', { name: 'Cancel order', exact: true }).click();
  await expect(page.getByText('CANCELLED', { exact: true })).toBeVisible();
  const after = await action(page, 'rewards');
  expect(after.balance).toBe(before.balance);
  expect(after.reserved).toBe(before.reserved);
  await page.goto('/rewards');
  await expect(page.locator('body')).toContainText('Cancellation credits restored');
  await capture(page, 'rewards-restored');
});
test('Drops show actual sold-out and cancelled admission states while preserving existing reservations', async ({
  browser,
}) => {
  const m = await browser.newContext(),
    s = await browser.newContext();
  const manager = await m.newPage(),
    student = await s.newPage();
  await login(manager, 'manager');
  await login(student, 'phase2a');
  const available = await action(student, 'offers', {
    lines: [{ item_id: '30000000-0000-4000-8000-000000000020', quantity: 1, price: 2000 }],
  });
  expect(available.length).toBeGreaterThan(0);
  const payload = {
    item_id: '30000000-0000-4000-8000-000000000020',
    quantity_cap: 1,
    walk_in_stock: 1,
    collection_start: available[0],
    collection_end: new Date(new Date(available[0]).getTime() + 20 * 60000).toISOString(),
  };
  const title = 'Phase II single-portion batch ' + Date.now();
  const batch = await action(manager, 'batch_create', {
    ...payload,
    title,
  });
  await student.goto('/food/drops?campaign=' + encodeURIComponent(title));
  const card = student.locator('article.drop-card').filter({ hasText: title }).first();
  await card.getByRole('button', { name: 'Reserve one portion' }).click();
  await student.waitForURL('**/orders/*');
  const orderUrl = student.url();
  await student.goto('/food/drops?campaign=' + encodeURIComponent(title));
  await expect(card.locator('.status-pill')).toHaveText('Sold out');
  await expect(card.getByRole('button', { name: 'Reserve one portion' })).toHaveCount(0);
  await capture(student, 'drop-sold-out');
  await action(manager, 'batch_cancel', {
    batch_id: batch.id,
    reason: 'Phase II verify cancellation preserves existing held order',
  });
  await student.reload();
  await expect(card.locator('.status-pill')).toHaveText('Cancelled');
  await expect(card.getByRole('button', { name: 'Reserve one portion' })).toHaveCount(0);
  await capture(student, 'drop-cancelled');
  await student.goto(orderUrl);
  await expect(student.getByRole('button', { name: 'Simulate successful payment' })).toBeVisible();
  await student.getByRole('button', { name: 'Cancel order', exact: true }).click();
  await expect(student.getByText('CANCELLED', { exact: true })).toBeVisible();
  await m.close();
  await s.close();
});

test('campus configuration is reviewed, audited, reflected at collection, then restored', async ({
  page,
}) => {
  await login(page, 'admin');
  await page.goto('/control');
  const counter = page.getByLabel('Pickup counter', { exact: true });
  const original = await counter.inputValue();
  try {
    await counter.fill('QA collection counter');
    await page
      .getByLabel('Reason for configuration change')
      .fill('Phase II browser check of collection counter');
    await page.getByRole('button', { name: 'Save campus schedule' }).click();
    await page.getByRole('button', { name: 'Confirm audited change' }).click();
    await expect(page.getByRole('status')).toContainText('Saved and recorded');
    await capture(page, 'campus-control');
    await page.goto('/campus/map');
    await expect(
      page.getByRole('heading', { name: 'Head to QA collection counter' }),
    ).toBeVisible();
  } finally {
    await page.goto('/control');
    await counter.fill(original);
    await page
      .getByLabel('Reason for configuration change')
      .fill('Restore original counter after browser QA');
    await page.getByRole('button', { name: 'Save campus schedule' }).click();
    await page.getByRole('button', { name: 'Confirm audited change' }).click();
    await expect(page.getByRole('status')).toContainText('Saved and recorded');
  }
});
test('merchant changes availability and stock through authorized UI and restores the original balance', async ({
  page,
}) => {
  await login(page, 'manager');
  await page.goto('/partner/menu');
  const row = page
    .locator('tr')
    .filter({ has: page.getByRole('cell', { name: 'Plain dosa', exact: true }) });
  await row.getByRole('button', { name: 'Available · pause' }).click();
  await expect(row.getByRole('button', { name: 'Paused · enable' })).toBeVisible();
  await row.getByRole('button', { name: 'Paused · enable' }).click();
  await page.goto('/partner/stock');
  const stockRow = page
    .locator('table')
    .first()
    .locator('tr')
    .filter({ has: page.getByRole('cell', { name: 'Plain dosa', exact: true }) });
  const before = Number(await stockRow.locator('td').nth(1).innerText());
  await page.getByLabel('Stock change for Plain dosa', { exact: true }).fill('1');
  await page
    .getByLabel('Reason for Plain dosa', { exact: true })
    .fill('Phase II stock adjustment verification');
  await stockRow.getByRole('button', { name: 'Record', exact: true }).click();
  await expect(stockRow.locator('td').nth(1)).toHaveText(String(before + 1));
  await page.getByLabel('Stock change for Plain dosa', { exact: true }).fill('-1');
  await stockRow.getByRole('button', { name: 'Record', exact: true }).click();
  await expect(stockRow.locator('td').nth(1)).toHaveText(String(before));
});
test('mobile cart navigation, keyboard access, reduced motion and persisted sign-in work together', async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await login(page);
  await clear(page);
  await page.goto('/explore');
  const card = page
    .locator('#menu .food-card')
    .filter({ has: page.getByRole('heading', { name: 'Plain dosa', exact: true }) });
  await card.getByRole('button', { name: 'Add Plain dosa', exact: true }).click();
  await expect(page.getByRole('link', { name: 'View cart', exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'View cart', exact: true }).click();
  await expect(page).toHaveURL(/\/cart$/);
  await expect(page.locator('output')).toHaveText('1');
  await capture(page, 'mobile-cart');
  const another = await context.newPage();
  await another.goto('/cart');
  await expect(another.locator('output')).toHaveText('1');
  await another.close();
  await page.goto('/profile');
  await page.evaluate(() => sessionStorage.setItem('campus-pass:qa', 'private fixture'));
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect
    .poll(() =>
      page.evaluate(
        () => Object.keys(sessionStorage).filter((k) => k.startsWith('campus-pass:')).length,
      ),
    )
    .toBe(0);
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  expect(
    await page
      .locator('.food-image img')
      .first()
      .evaluate((e) => getComputedStyle(e).transitionDuration),
  ).toBe('0s');
});
test('operational and analysis screens have no critical accessibility errors or browser exceptions', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  for (const [role, path, name] of [
    ['manager', '/partner/pos', 'pos'],
    ['manager', '/partner/menu', 'menu'],
    ['kitchen', '/kitchen', 'kitchen'],
    ['pickup', '/pickup-terminal', 'pickup'],
    ['display', '/display', 'display'],
    ['admin', '/control', 'control'],
    ['admin', '/twin', 'twin'],
    ['admin', '/control/economics', 'economics'],
    ['operator', '/demo', 'demo'],
  ]) {
    await login(page, role);
    await page.goto(path);
    if (path === '/twin')
      await expect(page.getByRole('button', { name: 'Run comparison' })).toBeEnabled();
    const axe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();
    expect(axe.violations, `${path} axe`).toEqual([]);
    await capture(page, name);
  }
  expect(errors).toEqual([]);
});
test('the structured merchant editor saves real metadata and restores it without changing stock or options', async ({
  page,
}) => {
  await login(page, 'manager');
  await page.goto('/partner/menu');
  await page.getByText('Add or edit food, hours and options', { exact: true }).click();
  await page.getByLabel('Choose a dish', { exact: true }).selectOption(dosa);
  await expect(page.getByLabel('Food name', { exact: true })).toHaveValue('Plain dosa');
  const description = page.getByLabel('Description', { exact: true }),
    original = await description.inputValue();
  await description.fill(original + ' Browser verification.');
  await page.getByRole('button', { name: 'Save food details', exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Food details saved.' })).toBeVisible();
  await page.goto(`/vendor/campus-canteen?item=${dosa}`);
  await expect(
    page.getByText(original + ' Browser verification.', { exact: true }).first(),
  ).toBeVisible();
  await page.goto('/partner/menu');
  await page.getByText('Add or edit food, hours and options', { exact: true }).click();
  await page.getByLabel('Choose a dish', { exact: true }).selectOption(dosa);
  await page.getByLabel('Description', { exact: true }).fill(original);
  await page.getByRole('button', { name: 'Save food details', exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Food details saved.' })).toBeVisible();
});
test('operator explicitly prepares an additive Drop scenario and the new dishes and batch are genuine database data', async ({
  page,
}) => {
  await login(page, 'operator');
  await page.goto('/demo');
  await page.getByLabel('Scenario', { exact: true }).selectOption('drop');
  await expect(page.getByText('Clock to set: 2026-12-07 10:00 · Asia/Kolkata')).toBeVisible();
  await page.getByRole('button', { name: 'Review scenario preparation' }).click();
  await page.getByRole('button', { name: 'Confirm fictional scenario setup' }).click();
  await expect(page.getByRole('status')).toContainText('Four labelled scenario dishes');
  await capture(page, 'demo-prepared');
  await login(page, 'phase2a');
  await page.goto('/food/drops');
  const card = page
    .locator('article.drop-card')
    .filter({ hasText: 'Fresh afternoon snack batch' })
    .first();
  await expect(card.getByRole('button', { name: 'Reserve one portion' })).toBeEnabled();
  await capture(page, 'drop-available');
});
test('merchant sees committed capacity and inventory history and resolves a real recorded order issue', async ({
  browser,
}) => {
  const a = await browser.newContext(),
    b = await browser.newContext();
  const student = await a.newPage(),
    manager = await b.newPage();
  await login(student, 'phase2b');
  await login(manager, 'manager');
  await clear(student);
  await student.goto(`/vendor/campus-canteen?item=${dosa}`);
  await student.getByRole('button', { name: /Add to my cart/ }).click();
  await expect.poll(async () => (await canonical(student)).length).toBe(1);
  await student.goto('/checkout');
  await student.getByRole('button', { name: 'Reserve for demo payment' }).click();
  await student.waitForURL('**/orders/*');
  await student.getByRole('button', { name: 'Simulate successful payment' }).click();
  await expect(student.getByText('Payment: succeeded', { exact: false })).toBeVisible();
  const note = 'Phase II issue ' + Date.now();
  await student.getByLabel('Report an order issue').fill(note);
  await student.getByRole('button', { name: 'Send issue to canteen' }).click();
  await expect(student.getByText('Your issue was recorded for the canteen team.')).toBeVisible();
  await manager.goto('/partner/business');
  const issue = manager.locator('.panel').filter({ has: manager.getByText(note, { exact: true }) });
  await issue.getByLabel('Resolution note').fill('Reviewed and resolved during local browser QA');
  await issue.getByRole('button', { name: 'Resolve issue', exact: true }).click();
  await expect(issue.getByText('Resolved', { exact: true })).toBeVisible();
  await manager.goto('/partner/capacity');
  await expect(manager.getByRole('heading', { name: 'Committed versus available' })).toBeVisible();
  await expect(manager.getByLabel('Capacity station', { exact: true })).toBeVisible();
  await expect(manager.locator('.capacity-meter').first()).toBeVisible();
  await capture(manager, 'capacity');
  await manager.goto('/partner/stock');
  await expect(manager.getByRole('heading', { name: 'Latest 30 stock events' })).toBeVisible();
  await capture(manager, 'stock-history');
  await student.getByRole('button', { name: 'Cancel order', exact: true }).click();
  await expect(student.getByText('CANCELLED', { exact: true })).toBeVisible();
  await a.close();
  await b.close();
});
