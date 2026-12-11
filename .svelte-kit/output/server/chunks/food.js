// src/lib/domain/food.ts
function optionGroups(item) {
	return Array.isArray(item.configuration) ? item.configuration : [];
}
function defaultOptions(item) {
	return optionGroups(item).flatMap((group) => group.options.filter((option) => group.min > 0 && option.default && option.active !== false).map((option) => option.id)).sort();
}
function unitPrice(item, options = defaultOptions(item)) {
	return item.price + optionGroups(item).flatMap((g) => g.options).filter((o) => options.includes(o.id)).reduce((sum, o) => sum + o.price, 0);
}
var legacy = {
	dosa: "masala-dosa",
	meals: "andhra-veg-meals",
	idli: "idli-sambar",
	rice: "veg-fried-rice",
	samosa: "samosa-pair",
	chai: "ginger-chai",
	pesarattu: "onion-pesarattu",
	lime: "fresh-lime-soda"
};
function foodImage(image, detail = false) {
	const slug = legacy[image] ?? image;
	return /^[a-z0-9-]+$/.test(slug) ? `/food/photos/${slug}${detail ? "" : "-card"}.webp` : "/food/photos/masala-dosa-card.webp";
}
function lineKey(itemId, options = []) {
	return itemId + ":" + [...options].sort().join(",");
}
export { unitPrice as a, optionGroups as i, foodImage as n, lineKey as r, defaultOptions as t };

//# sourceMappingURL=food.js.map