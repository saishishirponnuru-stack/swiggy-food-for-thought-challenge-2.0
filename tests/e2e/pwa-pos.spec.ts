import { test, expect, type Page } from '@playwright/test';
import fs from 'node:fs';
async function login(page: Page, role: string) {
  await page.goto('/login');
  await page.getByLabel('Demo email').fill(`${role}@campus.test`);
  await page.getByLabel('Password', { exact: true }).fill('CampusDemo!2026');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.waitForURL('**/profile');
}
test('POS attests cash through the same reservation and signed payment path', async ({ page }) => {
  await login(page, 'manager');
  await page.goto('/partner/pos');
  await page.getByRole('button', { name: 'Add Samosa pair', exact: true }).click();
  await page.getByRole('button', { name: 'Check kitchen capacity' }).click();
  await page.getByRole('button', { name: 'Confirm demo tender & order' }).click();
  await expect(
    page.getByRole('status').filter({ hasText: /Walk-in token .* confirmed/ }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Print pickup receipt' })).toBeVisible();
  await expect(page.locator('.pos-receipt')).toContainText('Samosa pair');
  await expect(page.locator('.pos-receipt')).toContainText('merchant-attested cash');
  await expect(page.locator('.pos-receipt')).toContainText('Private pickup code');
  expect(await page.locator('.pos-code').innerText()).toMatch(/^\d{6}$/);
});
test('merchant reviews and applies a validated menu CSV', async ({ page }) => {
  await login(page, 'manager');
  await page.goto('/partner/menu');
  await page.getByText('Review and import a menu CSV', { exact: true }).click();
  await page.getByLabel('CSV file · up to 60 KB').setInputFiles('static/templates/menu-import.csv');
  await expect(page.getByText('1 rows validated.', { exact: false })).toBeVisible();
  await page
    .getByLabel('Authorized change reason')
    .fill('Browser QA authorized fictional menu import');
  await page.getByRole('button', { name: 'Apply reviewed demo changes' }).click();
  await expect(
    page.getByRole('status').filter({ hasText: 'Imported 1 authorized demo rows' }),
  ).toBeVisible();
});
test('production manifest, service worker and private-cache rules are valid', async ({ page }) => {
  await page.goto('/');
  const manifest = await (await page.request.get('/manifest.webmanifest')).json();
  expect(manifest.display).toBe('standalone');
  for (const icon of manifest.icons) expect((await page.request.get(icon.src)).ok()).toBe(true);
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  const registrations = await page.evaluate(async () => {
    return (await navigator.serviceWorker.getRegistrations()).map((r) => r.active?.scriptURL);
  });
  expect(registrations.some((url) => url?.endsWith('/service-worker.js'))).toBe(true);
  const cached = await page.evaluate(async () => {
    const all = await Promise.all(
      (await caches.keys()).map(async (key) =>
        (await (await caches.open(key)).keys()).map((r) => r.url),
      ),
    );
    return all.flat();
  });
  expect(
    cached.some((url) => url.includes('/api/') || url.includes('/orders') || url.endsWith('/')),
  ).toBe(false);
  expect(cached.some((url) => url.endsWith('.woff2'))).toBe(true);
  const performanceData = await page.evaluate(() => ({
    navigation: performance.getEntriesByType('navigation').map((e) => ({
      duration: e.duration,
      domContentLoaded: (e as PerformanceNavigationTiming).domContentLoadedEventEnd,
    })),
    scripts: performance
      .getEntriesByType('resource')
      .filter((e) => e.name.endsWith('.js'))
      .map((e) => ({
        url: new URL(e.name).pathname,
        bytes: (e as PerformanceResourceTiming).encodedBodySize,
      })),
    width: innerWidth,
    overflow: document.documentElement.scrollWidth > innerWidth,
  }));
  fs.writeFileSync(
    'docs/qa/phase-ii/browser-performance.json',
    JSON.stringify(performanceData, null, 2),
  );
});
