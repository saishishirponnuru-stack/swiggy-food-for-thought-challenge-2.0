import type { Item } from '#lib/domain/model.ts';
import { unitPrice, defaultOptions, optionGroups } from '#lib/domain/food.ts';
export type Meal = { ids: string[]; total: number; score: number; slot?: string };
export function buildMeals(items: Item[], budget: number, mode = 'best'): Meal[] {
  const prices = new Map<string, number>();
  const units = new Map<string, number>();
  for (const item of items) {
    const options = defaultOptions(item);
    prices.set(item.id, unitPrice(item, options));
    units.set(
      item.id,
      1 +
        optionGroups(item)
          .flatMap((g) => g.options)
          .filter((o) => options.includes(o.id))
          .reduce((sum, o) => sum + (o.units ?? 0), 0),
    );
  }
  const eligible = items
    .filter(
      (item) =>
        item.active &&
        item.stock - item.walk_in_stock >= units.get(item.id)! &&
        prices.get(item.id)! <= budget,
    )
    .slice(0, 60);
  const result: Meal[] = [];
  const main = (item: Item) => ['Breakfast', 'Meals', 'Rice'].includes(item.category);
  function candidate(group: Item[]) {
    const total = group.reduce((sum, item) => sum + prices.get(item.id)!, 0);
    if (total > budget) return;
    const drinks = group.filter((item) => item.category === 'Drinks').length,
      mains = group.filter(main).length,
      sweets = group.filter((item) => item.category === 'Sweets').length;
    if (
      drinks > 1 ||
      mains > 1 ||
      sweets > 1 ||
      (group.length > 1 && group.every((item) => ['Drinks', 'Sweets'].includes(item.category)))
    )
      return;
    const categories = new Set(group.map((item) => item.category));
    if (group.length > 1 && categories.size !== group.length) return;
    if (mode === 'breakfast' && !group.some((item) => item.category === 'Breakfast')) return;
    if (mode === 'meal' && !mains) return;
    if (mode === 'drink' && !(mains && drinks)) return;
    if (mode === 'snack' && mains) return;
    const score =
      (mains ? 35 : 10) +
      (drinks && mains ? 15 : 0) +
      categories.size * 6 +
      (mode === 'snack' && group.some((item) => item.category === 'Snacks') ? 25 : 0) -
      total / 1000 -
      group.reduce((sum, item) => sum + item.minutes, 0) / 2;
    result.push({ ids: group.map((item) => item.id), total, score });
  }
  for (let a = 0; a < eligible.length; a++) {
    candidate([eligible[a]]);
    for (let b = a + 1; b < eligible.length; b++) {
      candidate([eligible[a], eligible[b]]);
      for (let c = b + 1; c < eligible.length; c++)
        candidate([eligible[a], eligible[b], eligible[c]]);
    }
  }
  result.sort(
    (a, b) => b.score - a.score || a.total - b.total || a.ids.join().localeCompare(b.ids.join()),
  );
  const selected: Meal[] = [];
  const appearances = new Map<string, number>();
  for (const count of [1, 2, 3]) {
    appearances.clear();
    for (const meal of result.filter((meal) => meal.ids.length === count)) {
      if (selected.filter((choice) => choice.ids.length === count).length >= 4) break;
      if (meal.ids.some((id) => (appearances.get(id) ?? 0) >= 3)) continue;
      selected.push(meal);
      for (const id of meal.ids) appearances.set(id, (appearances.get(id) ?? 0) + 1);
    }
  }
  return selected;
}
