import { test, expect, type Page, type Browser } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
async function login(page: Page, role: string) {
  await page.goto('/login');
  await page.getByLabel('Demo email').fill(`${role}@campus.test`);
  await page.getByLabel('Password', { exact: true }).fill('CampusDemo!2026');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.waitForURL('**/profile');
}
async function actor(browser: Browser, role: string) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await login(page, role);
  return { context, page };
}
test('responsive discovery, navigation, search and accessibility', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  fs.mkdirSync('docs/qa/phase-ii/regression', { recursive: true });
  for (const width of [360, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Less waiting. More break.' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.screenshot({
      path: `docs/qa/phase-ii/regression/home-${width}.png`,
      fullPage: true,
    });
  }
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  fs.writeFileSync('docs/qa/phase-ii/axe-home.json', JSON.stringify(results.violations, null, 2));
  expect(results.violations).toEqual([]);
  await page.getByRole('textbox', { name: 'Search food' }).fill('no-such-dish');
  await expect(page.getByRole('heading', { name: 'No matches on this menu.' })).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(page.getByRole('heading', { name: 'Masala dosa', exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});
test('independent student, kitchen, display and pickup sessions complete a real database journey', async ({
  browser,
}) => {
  const operator = await actor(browser, 'operator');
  await operator.page.request.post('/api/action', {
    data: { action: 'demo_clock', payload: { base: '2026-12-02T10:00:00+05:30' } },
    headers: { Origin: new URL(operator.page.url()).origin },
  });
  await operator.context.close();
  const student = await actor(browser, 'student'),
    kitchen = await actor(browser, 'kitchen'),
    pickup = await actor(browser, 'pickup'),
    display = await actor(browser, 'display');
  await student.page.getByLabel('Opt in to in-app ready reminders').check();
  await student.page.getByRole('button', { name: 'Save preferences' }).click();
  await expect(
    student.page.getByText('Your preferences are saved.', { exact: true }),
  ).toBeVisible();
  await student.page.goto('/');
  await student.page
    .locator('#menu')
    .getByRole('button', { name: 'Add Masala dosa', exact: true })
    .click();
  await student.page.getByRole('link', { name: 'View cart', exact: true }).click();
  await student.page.getByRole('link', { name: 'Choose pickup window' }).click();
  await expect(
    student.page.getByRole('button', { name: 'Reserve for demo payment' }),
  ).toBeEnabled();
  const counter = (
    await student.page.getByRole('heading', { name: /^Collect from / }).innerText()
  ).replace('Collect from ', '');
  await student.page.getByRole('button', { name: 'Reserve for demo payment' }).click();
  await student.page.waitForURL('**/orders/*');
  const orderURL = student.page.url();
  const token = (await student.page.getByRole('heading', { name: /^Order / }).innerText()).replace(
    'Order ',
    '',
  );
  await student.page.getByRole('button', { name: 'Simulate successful payment' }).click();
  await expect(student.page.getByText('Payment: succeeded', { exact: false })).toBeVisible();
  await student.page.getByRole('button', { name: 'Show pickup pass' }).click();
  const code = await student.page.locator('.pickup-pass .token').innerText();
  expect(code).toMatch(/^\d{6}$/);
  const slot = await student.page.locator('time[datetime]').getAttribute('datetime');
  const controller = await actor(browser, 'operator');
  await controller.page.request.post('/api/action', {
    data: {
      action: 'demo_clock',
      payload: { base: new Date(new Date(slot!).getTime() - 5 * 60000).toISOString() },
    },
    headers: { Origin: new URL(controller.page.url()).origin },
  });
  await controller.context.close();
  await kitchen.page.goto('/kitchen');
  const ticket = kitchen.page.locator('article.ticket').filter({ hasText: token });
  await ticket.getByRole('button', { name: 'Accept order' }).click();
  await ticket.getByRole('button', { name: 'Start preparation' }).click();
  await expect(ticket.locator('.job-button').first()).toBeVisible();
  for (const button of await ticket.locator('.job-button:not(.done)').all()) await button.click();
  await ticket.getByRole('button', { name: 'Mark ready for pickup' }).click();
  await expect(student.page.getByRole('heading', { name: 'Your food is ready.' })).toBeVisible({
    timeout: 10000,
  });
  await student.page.screenshot({
    path: 'docs/qa/phase-ii/regression/order-ready.png',
    fullPage: true,
  });
  await student.page.getByRole('link', { name: 'Open full-screen pickup pass' }).click();
  await expect(student.page.locator('.pickup-code')).toHaveText(code);
  await student.page.screenshot({
    path: 'docs/qa/phase-ii/verified/full-screen-pickup.png',
    fullPage: true,
  });
  await student.page.getByRole('link', { name: 'Order details', exact: false }).click();
  await display.page.goto('/display');
  await expect(
    display.page.locator('.token-board').getByText(token, { exact: true }),
  ).toBeVisible();
  await display.page.screenshot({
    path: 'docs/qa/phase-ii/regression/token-board.png',
    fullPage: true,
  });
  await pickup.page.goto('/pickup-terminal');
  await pickup.page.getByLabel('Pickup code or QR credential').fill(code);
  await pickup.page.getByRole('button', { name: 'Check pickup', exact: true }).click();
  await expect(pickup.page.getByRole('heading', { name: `Ready · ${token}` })).toBeVisible();
  await pickup.page.getByRole('button', { name: 'Confirm handover' }).click();
  await expect(pickup.page.getByText(`${token} collected. Handover recorded.`)).toBeVisible();
  await expect(student.page.getByRole('heading', { name: 'Enjoy your break.' })).toBeVisible({
    timeout: 10000,
  });
  await pickup.page.getByLabel('Pickup code or QR credential').fill(code);
  await pickup.page.getByRole('button', { name: 'Check pickup', exact: true }).click();
  await expect(pickup.page.getByRole('alert')).toContainText('already been collected');
  const outsider = await actor(browser, 'student2');
  await outsider.page.goto(orderURL);
  await expect(outsider.page.getByText('Order not found.', { exact: true })).toBeVisible();
  await outsider.page.goto('/kitchen');
  await expect(
    outsider.page.getByText('This account does not have permission.', { exact: true }),
  ).toBeVisible();
  await student.page.goto('/profile');
  await expect(
    student.page.getByText(`Your campus order ${token} is ready at ${counter}.`, { exact: true }),
  ).toBeVisible();
  await student.page.getByRole('button', { name: 'Sign out' }).click();
  await expect
    .poll(() =>
      student.page.evaluate(
        () => Object.keys(sessionStorage).filter((k) => k.startsWith('campus-pass:')).length,
      ),
    )
    .toBe(0);
  for (const a of [student, kitchen, pickup, display, outsider]) await a.context.close();
});
test('exposed informational and workbench routes render and restrict roles', async ({
  browser,
  page,
}) => {
  for (const path of [
    '/explore',
    '/vendor/campus-canteen',
    '/food/budget',
    '/campus',
    '/campus/map',
    '/profile',
  ]) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
  }
  const manager = await actor(browser, 'manager');
  for (const section of ['orders', 'pos', 'menu', 'stock', 'capacity', 'business', 'settings']) {
    await manager.page.goto(`/partner/${section}`);
    await expect(
      manager.page.getByRole('heading', { name: 'Campus Canteen', exact: true }),
    ).toBeVisible();
  }
  await manager.context.close();
});
