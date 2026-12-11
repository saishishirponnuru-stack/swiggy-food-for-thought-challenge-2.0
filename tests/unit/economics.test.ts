import { it, expect } from 'vitest';
import { economics, example, forecast } from '../../src/lib/domain/economics.ts';
it('reproduces illustrative GOV and commission and exposes a downside contribution', () => {
  const e = economics(example);
  expect(e.gov).toBe(42900000);
  expect(e.commission).toBe(1287000);
  expect(e.contribution).toBeLessThan(0);
  expect(e.breakEvenDaily).toBeNull();
});
it('zero capture creates no transaction revenue or fabricated demand', () => {
  const e = economics({ ...example, capture: 0 });
  expect(e.gov).toBe(0);
  expect(e.orders).toBe(0);
  expect(e.breakEvenDaily).toBeNull();
});
it('forecast keeps sparse fallback and confirmed future orders explicit', () => {
  expect(forecast([], 5).estimate).toBe(5);
  expect(forecast([1, 2, 3], 10).estimate).toBe(10);
});
