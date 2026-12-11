// src/lib/domain/search.ts
var aliases = {
	dosai: "dosa",
	idly: "idli",
	tea: "chai",
	beverages: "drinks",
	pani: "water",
	poori: "poori",
	uttappam: "uttapam"
};
function distanceOne(a, b) {
	if (Math.abs(a.length - b.length) > 1) return false;
	let i = 0, j = 0, changes = 0;
	while (i < a.length && j < b.length) {
		if (a[i] === b[j]) {
			i++;
			j++;
			continue;
		}
		if (++changes > 1) return false;
		if (a.length >= b.length) i++;
		if (b.length >= a.length) j++;
	}
	return changes + (i < a.length || j < b.length ? 1 : 0) <= 1;
}
function foodMatches(item, query) {
	const text = [
		item.name,
		item.description,
		item.category,
		...item.keywords ?? []
	].join(" ").toLowerCase();
	const words = text.split(/[^a-z0-9]+/);
	return query.toLowerCase().trim().split(/\s+/).every((term) => {
		const canonical = aliases[term] ?? term;
		return text.includes(canonical) || canonical.length >= 4 && words.some((word) => distanceOne(canonical, word));
	});
}
export { foodMatches as t };

//# sourceMappingURL=search2.js.map