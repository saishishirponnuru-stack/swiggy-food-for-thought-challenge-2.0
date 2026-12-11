import { describe, it, expect } from 'vitest';
import { plan, budget } from '../../src/lib/domain/planner.ts';
import { compare, defaults, prng } from '../../src/lib/simulation/engine.ts';
import { money } from '../../src/lib/domain/model.ts';
it('money displays accepted paise exactly rather than rounding an order total', () => {
  expect(money(1250)).toBe('₹12.50');
  expect(money(4500)).toBe('₹45');
  expect(money(12345)).toBe('₹123.45');
});
describe('BreakSync domain precheck', () => {
  const resources = [
    { id: 'hot', parallel: 2, walkIn: 1, paused: false },
    { id: 'pack', parallel: 2, walkIn: 1, paused: false },
  ];
  const tasks = [
    { id: 'cook', resource: 'hot', minutes: 3 },
    { id: 'pack', resource: 'pack', minutes: 1, after: ['cook'] },
  ];
  it('allocates dependencies before packing without overbooking', () => {
    const a = plan(tasks, resources, [], 0, 10);
    expect(a.ok).toBe(true);
    if (a.ok) {
      expect(a.bookings.filter((b) => b.resource === 'hot').every((b) => b.minute < 9)).toBe(true);
      expect(plan(tasks, resources, a.bookings, 5, 10).ok).toBe(false);
    }
  });
  it('reserves a resource for walk-ins', () => {
    const existing = Array.from({ length: 10 }, (_, minute) => ({
      resource: 'hot',
      minute,
      units: 1,
    }));
    expect(plan(tasks, resources, existing, 0, 10).ok).toBe(false);
    expect(plan(tasks, resources, existing, 0, 10, 'walkin').ok).toBe(true);
  });
  it('rejects paused and cyclic task graphs', () => {
    expect(plan(tasks, [{ ...resources[0], paused: true }, resources[1]], [], 0, 10)).toEqual({
      ok: false,
      reason: 'PAUSED',
    });
    expect(
      plan(
        [
          { id: 'a', resource: 'hot', minutes: 1, after: ['b'] },
          { id: 'b', resource: 'hot', minutes: 1, after: ['a'] },
        ],
        resources,
        [],
        0,
        10,
      ),
    ).toEqual({ ok: false, reason: 'DEPENDENCY' });
  });
  it('budget combinations stay bounded, in stock and diverse', () => {
    const items = [
      { id: 'a', price: 4500, stock: 2, category: 'Breakfast' },
      { id: 'b', price: 1500, stock: 2, category: 'Drinks' },
      { id: 'c', price: 2000, stock: 0, category: 'Snacks' },
    ];
    expect(budget(items, 6000)).toEqual([{ ids: ['a', 'b'], total: 6000 }]);
    expect(budget(items, 5000)).toEqual([]);
  });
});
describe('seeded simulator', () => {
  it('reproduces exactly and conserves every demanded job', () => {
    expect(compare(defaults)).toEqual(compare(defaults));
    for (const r of compare(defaults))
      expect(r.fulfilled + r.abandoned + r.rejected + r.cancelled + r.noShow).toBe(
        defaults.students,
      );
  });
  it('has meaningful zero demand and no stock outcomes', () => {
    for (const r of compare({ ...defaults, students: 0 }))
      expect(r.fulfilled + r.rejected + r.meanWait).toBe(0);
    for (const r of compare({ ...defaults, stock: 0, cancelShare: 0 }))
      expect(r.stockouts).toBe(defaults.students);
  });
  it('rejects all demand if kitchen is closed', () => {
    for (const r of compare({ ...defaults, stations: 0, cancelShare: 0 }))
      expect(r.rejected).toBe(defaults.students);
  });
  it('reports overload and carryover without hiding unserved jobs', () => {
    for (const r of compare({ ...defaults, students: 500, patienceMinutes: 60, stock: 1000 })) {
      expect(r.fulfilled + r.abandoned + r.rejected + r.cancelled + r.noShow).toBe(500);
      expect(r.rejected + r.abandoned + r.carryover).toBeGreaterThan(0);
    }
  });
  it('ample capacity completes demand, same exogenous seed across scenarios', () => {
    const v = {
      ...defaults,
      students: 5,
      stations: 100,
      billingSeconds: 0,
      prepSeconds: 1,
      handoverSeconds: 1,
      stock: 100,
      patienceMinutes: 60,
      cancelShare: 0,
      noShowShare: 0,
    };
    expect(compare(v).every((r) => r.fulfilled === 5)).toBe(true);
    const a = prng(1),
      b = prng(1);
    expect(Array.from({ length: 5 }, a)).toEqual(Array.from({ length: 5 }, b));
  });
});
