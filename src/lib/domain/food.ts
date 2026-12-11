import type { Item } from '#lib/domain/model.ts';
export type FoodOption = {
  id: string;
  label: string;
  price: number;
  minutes?: number;
  units?: number;
  active?: boolean;
  default?: boolean;
};
export type OptionGroup = {
  id: string;
  name: string;
  min: number;
  max: number;
  options: FoodOption[];
};
export function optionGroups(item: Item): OptionGroup[] {
  return (Array.isArray(item.configuration) ? item.configuration : []) as unknown as OptionGroup[];
}
export function defaultOptions(item: Item): string[] {
  return optionGroups(item)
    .flatMap((group) =>
      group.options
        .filter((option) => group.min > 0 && option.default && option.active !== false)
        .map((option) => option.id),
    )
    .sort();
}
export function unitPrice(item: Item, options: string[] = defaultOptions(item)) {
  return (
    item.price +
    optionGroups(item)
      .flatMap((g) => g.options)
      .filter((o) => options.includes(o.id))
      .reduce((sum, o) => sum + o.price, 0)
  );
}
const legacy: Record<string, string> = {
  dosa: 'masala-dosa',
  meals: 'andhra-veg-meals',
  idli: 'idli-sambar',
  rice: 'veg-fried-rice',
  samosa: 'samosa-pair',
  chai: 'ginger-chai',
  pesarattu: 'onion-pesarattu',
  lime: 'fresh-lime-soda',
};
export function foodImage(image: string, detail = false) {
  const slug = legacy[image] ?? image;
  return /^[a-z0-9-]+$/.test(slug)
    ? `/food/photos/${slug}${detail ? '' : '-card'}.webp`
    : '/food/photos/masala-dosa-card.webp';
}
export function lineKey(itemId: string, options: string[] = []) {
  return itemId + ':' + [...options].sort().join(',');
}
