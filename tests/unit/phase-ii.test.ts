import { it, expect } from 'vitest';
import { invitationCode } from '../../src/lib/domain/invitations.ts';
import { foodMatches } from '../../src/lib/domain/search.ts';
import { buildMeals } from '../../src/lib/domain/meals.ts';
import { unitPrice, lineKey, defaultOptions } from '../../src/lib/domain/food.ts';
import { economics, example } from '../../src/lib/domain/economics.ts';
import { compare, defaults } from '../../src/lib/simulation/engine.ts';
import type { Item } from '../../src/lib/domain/model.ts';
const food = (id: string, category: string, price: number, extra: Partial<Item> = {}): Item =>
  ({
    id,
    name: id,
    category,
    price,
    stock: 20,
    walk_in_stock: 2,
    active: true,
    minutes: 2,
    sort: 1,
    description: 'Fictional food',
    keywords: [],
    configuration: [],
    vegetarian: true,
    ...extra,
  }) as Item;
it('accepts exact copied code and private URL, with case and whitespace normalization', () => {
  expect(invitationCode(' abcd1234abcd1234 ')).toBe('ABCD1234ABCD1234');
  expect(invitationCode('http://127.0.0.1:5173/together/ABCD1234ABCD1234')).toBe(
    'ABCD1234ABCD1234',
  );
  expect(invitationCode('not-a-code')).toBeNull();
  expect(invitationCode('https://example.test/other/ABCD1234ABCD1234')).toBeNull();
});
it('search recognizes aliases, one-character typos and explicit dietary keywords', () => {
  const i = food('Masala dosa', 'Breakfast', 2500, { keywords: ['potato', 'vegetarian'] });
  expect(foodMatches(i, 'dosai')).toBe(true);
  expect(foodMatches(i, 'dosaa')).toBe(true);
  expect(foodMatches(i, 'potato dosa')).toBe(true);
  expect(foodMatches(i, 'chicken')).toBe(false);
});
it('configured default prices and stable sorted identities match independent selected variants', () => {
  const i = food('Rice', 'Rice', 5000, {
    configuration: [
      {
        id: 'portion',
        name: 'Portion',
        min: 1,
        max: 1,
        options: [{ id: 'large', label: 'Large', price: 1500, default: true }],
      },
    ],
  });
  expect(defaultOptions(i)).toEqual(['large']);
  expect(unitPrice(i)).toBe(6500);
  expect(lineKey(i.id, ['b', 'a'])).toBe(lineKey(i.id, ['a', 'b']));
  expect(lineKey(i.id, ['large'])).not.toBe(lineKey(i.id, ['regular']));
});
it('budget meals stay coherent and affordable rather than exhausting the budget', () => {
  const items = [
    food('Dosa', 'Breakfast', 2500),
    food('Rice', 'Rice', 5000),
    food('Chai', 'Drinks', 1000),
    food('Coffee', 'Drinks', 1500),
    food('Snack', 'Snacks', 1500),
    food('Sweet', 'Sweets', 2000),
  ];
  const meals = buildMeals(items, 8000);
  expect(meals.some((m) => m.ids.length === 1)).toBe(true);
  expect(meals.some((m) => m.ids.length === 2)).toBe(true);
  expect(meals.some((m) => m.ids.length === 3)).toBe(true);
  for (const m of meals) {
    expect(m.total).toBeLessThanOrEqual(8000);
    expect(m.ids.filter((id) => ['Dosa', 'Rice'].includes(id)).length).toBeLessThanOrEqual(1);
    expect(m.ids.filter((id) => ['Chai', 'Coffee'].includes(id)).length).toBeLessThanOrEqual(1);
  }
  expect(buildMeals(items, 500)).toEqual([]);
});
it('paid required defaults cannot hide a budget overflow', () => {
  const i = food('Rice', 'Rice', 5000, {
    configuration: [
      {
        id: 'p',
        name: 'Portion',
        min: 1,
        max: 1,
        options: [{ id: 'large', label: 'Large', price: 1500, default: true }],
      },
    ],
  });
  expect(buildMeals([i], 6000)).toEqual([]);
});
it('reward cost is split and deducted exactly once from each party', () => {
  const r = economics({
    ...example,
    rewardsRate: 0.02,
    platformRewardShare: 0.6,
    merchantMargin: 0.3,
  });
  expect(r.platformRewards + r.merchantRewards).toBe(r.rewards);
  expect(r.contribution).toBe(
    r.revenue - r.payment - r.support - example.fixedPaise - r.onboarding - r.platformRewards,
  );
  expect(r.merchantContribution).toBe(Math.round(r.gov * 0.3) - r.commission - r.merchantRewards);
  expect(r.merchantReceipts).toBe(r.gov - r.commission - r.merchantRewards);
});
it('Twin traces remain deterministic and match computed peak and waiting outcomes', () => {
  const a = compare(defaults),
    b = compare(defaults);
  expect(a).toEqual(b);
  for (const r of a) {
    expect(r.waits.length).toBe(r.fulfilled);
    expect(Math.max(0, ...r.queueSamples.map((p) => p.count))).toBe(r.peakQueue);
    expect(r.queueSamples.every((p, i, list) => i === 0 || p.at >= list[i - 1].at)).toBe(true);
  }
});
