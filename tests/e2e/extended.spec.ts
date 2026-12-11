import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
async function login(page: Page, role: string) {
  await page.goto('/login');
  await page.getByLabel('Demo email').fill(`${role}@campus.test`);
  await page.getByLabel('Password', { exact: true }).fill('CampusDemo!2026');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.waitForURL('**/profile');
}
test('favourites, preferences, QuickPick, budget and MCP fixture work', async ({ page }) => {
  await login(page, 'student');
  await page.getByLabel('Opt in to in-app ready reminders').check();
  await page.getByRole('button', { name: 'Save preferences' }).click();
  await expect(
    page.getByRole('status').filter({ hasText: 'Your preferences are saved.' }),
  ).toBeVisible();
  await page.goto('/vendor/campus-canteen?item=20000000-0000-4000-8000-000000000002');
  const favourite = page.getByRole('button', { name: /Save favourite|Saved to favourites/ });
  await expect(favourite).toBeEnabled();
  if ((await favourite.innerText()) === 'Saved to favourites') await favourite.click();
  await page.getByRole('button', { name: 'Save favourite', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Saved to favourites' })).toBeVisible();
  await page.goto('/explore?saved=1');
  await expect(page.getByRole('heading', { name: 'Andhra veg meals', exact: true })).toBeVisible();
  await page.goto('/food/quickpick');
  await expect(page.getByRole('heading', { name: 'Food that fits your break.' })).toBeVisible();
  await page.getByRole('button', { name: 'Find my food' }).click();
  await expect(page.locator('body')).not.toContainText('Something needs attention.');
  await page.goto('/food/budget');
  await expect(page.getByRole('button', { name: 'Add this pair' }).first()).toBeVisible();
  await page.goto('/beyond-campus');
  await page.getByRole('textbox', { name: 'Fixture restaurant search' }).fill('food');
  await page.getByRole('button', { name: 'Search local fixture' }).click();
  await expect(page.getByRole('heading', { name: 'Illustrative City Kitchen' })).toBeVisible();
  const a11y = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(a11y.violations).toEqual([]);
});
test('Together invitations work across separate accounts and preserve payment privacy', async ({
  browser,
}) => {
  const first = await browser.newContext(),
    second = await browser.newContext(),
    a = await first.newPage(),
    b = await second.newPage();
  await login(a, 'student');
  await login(b, 'student2');
  await a.goto('/together');
  await a.getByRole('button', { name: 'Create private invitation' }).click();
  await expect(a.getByRole('heading', { name: /Preferred collection/ })).toBeVisible();
  const link = a.url();
  await b.goto(link);
  await b.getByRole('button', { name: 'Join this group' }).click();
  await expect(b.getByText(/2 joined · 0 members/)).toBeVisible();
  await expect(b.locator('body')).not.toContainText('student@campus.test');
  await first.close();
  await second.close();
});
test('merchant schedules a drop, student reserves it, cancellation releases it', async ({
  browser,
}) => {
  const manager = await browser.newContext(),
    student = await browser.newContext(),
    a = await manager.newPage(),
    b = await student.newPage();
  await login(a, 'manager');
  await login(b, 'student');
  await a.goto('/partner/drops');
  const title = 'Browser QA · afternoon batch ' + Date.now();
  await a.getByLabel('Batch title').fill(title);
  await a.getByRole('button', { name: 'Schedule demo batch' }).click();
  await expect(
    a.getByRole('status').filter({ hasText: 'Fictional batch scheduled.' }),
  ).toBeVisible();
  await b.goto('/food/drops?campaign=' + encodeURIComponent(title));
  const card = b.locator('article.panel').filter({ hasText: title }).last();
  await expect(card.getByRole('button', { name: 'Reserve one portion' })).toBeEnabled();
  await card.getByRole('button', { name: 'Reserve one portion' }).click();
  await b.waitForURL('**/orders/*');
  await b.getByRole('button', { name: 'Cancel order', exact: true }).click();
  await expect(b.getByText('CANCELLED', { exact: true })).toBeVisible();
  await manager.close();
  await student.close();
});
test('Twin worker, economics and institutional aggregates render without browser errors', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await login(page, 'admin');
  await page.goto('/control');
  await expect(page.getByRole('heading', { name: 'A view of the campus rhythm.' })).toBeVisible();
  await page.goto('/twin');
  await expect(page.getByRole('button', { name: 'Run comparison' })).toBeEnabled();
  const originalResults = await page.locator('table').allTextContents();
  expect(originalResults).toHaveLength(2);
  await page.getByRole('button', { name: 'Run comparison' }).click();
  await expect(page.getByRole('button', { name: 'Run comparison' })).toBeEnabled();
  expect(await page.locator('table').allTextContents()).toEqual(originalResults);
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await page.getByRole('button', { name: 'Step 30 seconds' }).click();
  await page.screenshot({ path: 'docs/qa/phase-ii/regression/twin.png', fullPage: true });
  await page.goto('/control/economics');
  await expect(
    page.getByText('No break-even at these unit economics', { exact: false }),
  ).toBeVisible();
  await expect(page.getByText('₹4,29,000', { exact: true }).first()).toBeVisible();
  await page.getByLabel('Total campus orders / working day', { exact: true }).fill('600');
  await expect(page.getByText('₹8,58,000', { exact: true }).first()).toBeVisible();
  await page.getByRole('button', { name: 'Reset illustrative assumptions' }).click();
  await expect(page.getByText('₹4,29,000', { exact: true }).first()).toBeVisible();
  expect(errors).toEqual([]);
});
test('offline display becomes safely stale, then reconnects', async ({ page, context }) => {
  await page.clock.install();
  await login(page, 'display');
  await page.goto('/display');
  await expect(page.getByRole('heading', { name: 'Ready for a good break.' })).toBeVisible();
  await expect(page.getByRole('status').filter({ hasText: 'Live updates' })).toBeVisible();
  await context.setOffline(true);
  await page.clock.fastForward(31000);
  await expect(page.getByRole('heading', { name: 'Updates paused.' })).toBeVisible();
  await context.setOffline(false);
  await page.clock.fastForward(16000);
  await expect(page.getByRole('heading', { name: 'Updates paused.' })).toBeHidden();
});
