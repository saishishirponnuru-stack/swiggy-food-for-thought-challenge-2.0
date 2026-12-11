import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
async function operator(page: Page) {
  await page.goto('/login?next=/demo');
  await page.getByLabel('Demo email').fill('operator@campus.test');
  await page.getByLabel('Password', { exact: true }).fill('CampusDemo!2026');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.waitForURL('**/demo');
}
test('visitor and one-click student can plan after closing without privileged access', async ({
  browser,
}) => {
  const op = await browser.newContext(),
    student = await browser.newContext();
  const o = await op.newPage(),
    p = await student.newPage();
  await operator(o);
  try {
    await o.getByRole('button', { name: 'After hours', exact: true }).click();
    await expect(o.getByRole('status')).toContainText('updated');
    await p.goto('/food/budget?budget=60&veg=1');
    await expect(p.getByRole('button', { name: 'Add this pair' }).first()).toBeVisible();
    await p.goto('/demo/start');
    await expect(p.getByRole('button', { name: 'Start student demo' })).toBeEnabled();
    const axe = await new AxeBuilder({ page: p }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(axe.violations).toEqual([]);
    fs.mkdirSync('docs/qa/phase-iii', { recursive: true });
    await p.screenshot({ path: 'docs/qa/phase-iii/start.png' });
    await p.getByRole('button', { name: 'Start student demo' }).click();
    await p.waitForURL('**/');
    await expect(p.locator('#menu')).not.toContainText('Demo ·');
    const denied = await p.request.get('/demo');
    expect(denied.status()).toBe(403);
    await p.goto('/food/quickpick?minutes=10&budget=80');
    await expect(
      p.getByText(/Next\s+operating\s+window:\s*\d{4}-\d\d-\d\d 09:00 IST/),
    ).toBeVisible();
    await p.goto('/food/budget?budget=60&veg=1');
    await p.locator('.quick-budget a').filter({ hasText: '₹80' }).click();
    await expect(p.getByRole('checkbox')).toBeChecked();
    await expect(p.getByRole('button', { name: 'Add this pair' }).first()).toBeVisible();
    const meal = p.locator('article.meal-card').first();
    await expect(meal).toContainText('collection not checked');
    await meal.getByRole('button', { name: 'Check pickup' }).click();
    await expect(meal.getByRole('status')).toContainText(
      /Next verified opportunity:|Currently unavailable for pickup/,
    );
    await p.locator('.quick-budget a').evaluateAll((links) => {
      for (const budget of ['30', '50', '80'])
        (
          links.find(
            (a) => new URL((a as HTMLAnchorElement).href).searchParams.get('budget') === budget,
          ) as HTMLAnchorElement
        ).click();
    });
    await expect(p.locator('.quick-budget [aria-current=true]')).toHaveText('₹80');
    await expect(p.getByRole('checkbox')).toBeChecked();
    await p.screenshot({ path: 'docs/qa/phase-iii/budget.png' });
    await o.getByRole('button', { name: 'Freeze time' }).click();
    await expect(o.getByRole('button', { name: 'Resume clock' })).toBeVisible();
    await o.getByRole('button', { name: '+15 min', exact: true }).click();
    await expect(o.locator('.concept')).toContainText('8:26');
    await expect(p.locator('.concept')).toContainText('8:26', { timeout: 15000 });
  } finally {
    await o.getByRole('button', { name: 'Morning break', exact: true }).click();
    await expect(o.locator('.concept')).toContainText('10:30');
    await op.close();
    await student.close();
  }
});
