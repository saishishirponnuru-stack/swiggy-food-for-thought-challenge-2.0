import { chromium } from '@playwright/test';
import fs from 'node:fs';
const browser = await chromium.launch(),
  page = await browser.newPage(),
  base = 'http://127.0.0.1:5173',
  errors = [],
  failed = [],
  samples = {};
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text());
});
page.on('requestfailed', (r) =>
  failed.push({ path: new URL(r.url()).pathname, error: r.failure()?.errorText }),
);
try {
  await page.goto(base + '/login');
  await page.getByLabel('Demo email').fill('student2@campus.test');
  await page.getByLabel('Password', { exact: true }).fill('CampusDemo!2026');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.waitForURL('**/profile');
  for (const route of ['/', '/food/budget?budget=80', '/food/quickpick?minutes=10&budget=80']) {
    const values = [];
    for (let i = 0; i < 6; i++) {
      const start = performance.now();
      const response = await page.goto(base + route);
      await page.locator('h1').waitFor();
      if (response.status() !== 200) throw Error(route + response.status());
      values.push(Math.round(performance.now() - start));
    }
    const sorted = values.slice(1).sort((a, b) => a - b);
    samples[route] = { cold: values[0], warm: values.slice(1), median: sorted[2], p95: sorted[4] };
  }
  fs.mkdirSync('docs/qa/phase-iii', { recursive: true });
  const result = { at: new Date(), samples, errors, failed };
  fs.writeFileSync(
    'docs/qa/phase-iii/' + process.argv[2] + '.json',
    JSON.stringify(result, null, 2),
  );
  console.log(result);
} finally {
  await browser.close();
}
