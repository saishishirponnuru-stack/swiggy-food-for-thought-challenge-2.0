import { test, expect } from '@playwright/test';

test('keyboard skip link and reduced-motion styles work', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
  expect(
    await page
      .locator('.food-image img')
      .first()
      .evaluate((element) => getComputedStyle(element).transitionDuration),
  ).toBe('0s');
});

test('touch discovery filters work at a phone viewport without overflow', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Add Masala dosa', exact: true })).toBeEnabled();
  await page
    .locator('.category-rail')
    .getByRole('button', { name: 'Breakfast', exact: true })
    .tap();
  await expect(page.getByRole('heading', { name: 'Masala dosa', exact: true })).toBeVisible();
  await expect(
    page.locator('#menu').getByRole('heading', { name: 'Samosa pair', exact: true }),
  ).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: 'docs/qa/phase-ii/regression/touch-390.png', fullPage: true });
  await context.close();
});

test('camera denial guides an authorized pickup operator to the manual fallback', async ({
  page,
}) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      throw new DOMException('QA camera denial', 'NotAllowedError');
    };
  });
  await page.goto('/login');
  await page.getByLabel('Demo email').fill('pickup@campus.test');
  await page.getByLabel('Password', { exact: true }).fill('CampusDemo!2026');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.waitForURL('**/profile');
  await page.goto('/pickup-terminal');
  await expect(
    page
      .getByRole('navigation', { name: 'Main navigation' })
      .getByRole('link', { name: 'Operations', exact: true }),
  ).toHaveCount(0);
  await page.getByRole('button', { name: 'Start QR camera' }).click();
  await expect(page.getByRole('alert')).toContainText('Use the manual pickup code instead.');
  await expect(page.getByLabel('Pickup code or QR credential')).toBeEditable();
});
