import { i as derived, m as attr, o as ensure_array_like, p as snapshot, t as attr_class, y as escape_html } from "../../../../chunks/server2.js";
import { a as unitPrice, i as optionGroups, n as foodImage, t as defaultOptions } from "../../../../chunks/food.js";
import "../../../../chunks/navigation.js";
import { n as money, r as time } from "../../../../chunks/model.js";
import { t as CapacitySnapshot } from "../../../../chunks/CapacitySnapshot.js";
import { z } from "zod";
import { t as Tickets } from "../../../../chunks/Tickets.js";
import { t as Live } from "../../../../chunks/Live.js";
import "../../../../chunks/state.js";
import { t as foodMatches } from "../../../../chunks/search2.js";
// src/lib/components/OpsNav.svelte
function OpsNav($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { section = "orders" } = $$props;
		$$renderer.push(`<nav class="tabs ops-nav" aria-label="Partner navigation"><!--[-->`);
		const each_array = ensure_array_like([
			"orders",
			"pos",
			"menu",
			"stock",
			"capacity",
			"drops",
			"rewards",
			"business",
			"settings"
		]);
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let name = each_array[$$index];
			$$renderer.push(`<a${attr("href", `/partner/${name}`)}${attr_class("", void 0, { "active": section === name })}>${escape_html(name === "pos" ? "Walk-in POS" : name.charAt(0).toUpperCase() + name.slice(1))}</a>`);
		}
		$$renderer.push(`<!--]--><a href="/kitchen">Kitchen</a><a href="/pickup-terminal">Pickup</a></nav>`);
	});
}
// src/lib/components/MenuEditor.svelte
function MenuEditor($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { items } = $$props;
		const fresh = () => ({
			id: null,
			name: "",
			description: "",
			category: "Breakfast",
			price: 3e3,
			stock: 20,
			station: "griddle",
			minutes: 3,
			dietary: "veg",
			active: true,
			image: "dosa",
			allergens: "Not verified. Ask the canteen about ingredients and cross-contact.",
			available_from: 540,
			available_to: 1050,
			available_days: [
				1,
				2,
				3,
				4,
				5,
				6
			]
		});
		let draft = fresh();
		let groups = [];
		let keywords = "";
		let selected = "";
		let busy = false;
		function edit(id) {
			const item = items.find((item) => item.id === id);
			if (!item) {
				draft = fresh();
				groups = [];
				keywords = "";
				return;
			}
			draft = {
				id: item.id,
				name: item.name,
				description: item.description,
				category: item.category,
				price: item.price,
				stock: item.stock,
				station: item.station,
				minutes: item.minutes,
				dietary: item.dietary,
				active: item.active,
				image: item.image,
				allergens: item.allergens,
				available_from: item.available_from,
				available_to: item.available_to,
				available_days: [...item.available_days]
			};
			groups = structuredClone(snapshot(optionGroups(item))).map((group) => ({
				...group,
				options: group.options.map((option) => ({
					...option,
					active: option.active ?? true,
					default: option.default ?? false,
					minutes: option.minutes ?? 0,
					units: option.units ?? 0
				}))
			}));
			keywords = item.keywords.join(", ");
		}
		$$renderer.push(`<details class="panel menu-editor"><summary>Add or edit food, hours and options</summary><label class="field">Choose a dish`);
		$$renderer.select({
			"aria-label": "Choose a dish",
			value: selected,
			onchange: (event) => edit(event.currentTarget.value)
		}, ($$renderer) => {
			$$renderer.option({ value: "" }, ($$renderer) => {
				$$renderer.push(`Create a new fictional dish`);
			});
			$$renderer.push(`<!--[-->`);
			const each_array = ensure_array_like(items);
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let item = each_array[$$index];
				$$renderer.option({ value: item.id }, ($$renderer) => {
					$$renderer.push(`${escape_html(item.name)}`);
				});
			}
			$$renderer.push(`<!--]-->`);
		});
		$$renderer.push(`</label> <form><div class="form-grid"><label class="field">Food name<input${attr("value", draft.name)} minlength="2" maxlength="100" required=""/></label><label class="field">Category`);
		$$renderer.select({ value: draft.category }, ($$renderer) => {
			$$renderer.push(`<!--[-->`);
			const each_array_1 = ensure_array_like([
				"Breakfast",
				"Meals",
				"Rice",
				"Snacks",
				"Drinks",
				"Sweets"
			]);
			for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
				let category = each_array_1[$$index_1];
				$$renderer.option({}, ($$renderer) => {
					$$renderer.push(`${escape_html(category)}`);
				});
			}
			$$renderer.push(`<!--]-->`);
		});
		$$renderer.push(`</label><label class="field">Price · paise<input type="number" min="100" max="100000" step="1"${attr("value", draft.price)} required=""/></label><label class="field">Dietary classification`);
		$$renderer.select({ value: draft.dietary }, ($$renderer) => {
			$$renderer.option({ value: "veg" }, ($$renderer) => {
				$$renderer.push(`Vegetarian`);
			});
			$$renderer.option({ value: "egg" }, ($$renderer) => {
				$$renderer.push(`Contains egg`);
			});
			$$renderer.option({ value: "nonveg" }, ($$renderer) => {
				$$renderer.push(`Non vegetarian`);
			});
		});
		$$renderer.push(`</label><label class="field">Description<textarea minlength="3" maxlength="500" required="">`);
		const $$body = escape_html(draft.description);
		if ($$body) $$renderer.push(`${$$body}`);
		$$renderer.push(`</textarea></label><label class="field">Ingredients / allergen information<textarea maxlength="500">`);
		const $$body_1 = escape_html(draft.allergens);
		if ($$body_1) $$renderer.push(`${$$body_1}`);
		$$renderer.push(`</textarea></label><label class="field">Preparation station`);
		$$renderer.select({ value: draft.station }, ($$renderer) => {
			$$renderer.push(`<!--[-->`);
			const each_array_2 = ensure_array_like([
				"griddle",
				"hot",
				"drinks"
			]);
			for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
				let station = each_array_2[$$index_2];
				$$renderer.option({}, station);
			}
			$$renderer.push(`<!--]-->`);
		});
		$$renderer.push(`</label><label class="field">Preparation minutes<input type="number" min="1" max="20"${attr("value", draft.minutes)} required=""/></label><label class="field">Available from · minute of day<input type="number" min="0" max="1439"${attr("value", draft.available_from)} required=""/></label><label class="field">Available until · minute of day<input type="number" min="1" max="1440"${attr("value", draft.available_to)} required=""/></label><label class="field">${escape_html(draft.id ? "Current stock · adjust in Stock" : "Opening stock")}<input type="number" min="0" max="10000"${attr("value", draft.stock)}${attr("disabled", !!draft.id, true)}/></label><label class="field">Search aliases<input${attr("value", keywords)} placeholder="dosa, dosai"/></label><label class="field">Food photograph`);
		$$renderer.select({ value: draft.image }, ($$renderer) => {
			$$renderer.push(`<!--[-->`);
			const each_array_3 = ensure_array_like([...new Set(items.map((item) => item.image))]);
			for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
				let image = each_array_3[$$index_3];
				$$renderer.option({ value: image }, ($$renderer) => {
					$$renderer.push(`${escape_html(image.replaceAll("-", " "))}`);
				});
			}
			$$renderer.push(`<!--]-->`);
		});
		$$renderer.push(`<img class="menu-preview"${attr("src", foodImage(draft.image))} alt="Selected food demonstration photograph" width="120" height="90"/></label><label class="check-field"><input type="checkbox"${attr("checked", draft.active, true)}/>Available for new orders</label></div> <fieldset class="option-group"><legend>Available days</legend> <div class="actions"><!--[-->`);
		const each_array_4 = ensure_array_like([
			"Mon",
			"Tue",
			"Wed",
			"Thu",
			"Fri",
			"Sat",
			"Sun"
		]);
		for (let index = 0, $$length = each_array_4.length; index < $$length; index++) {
			let day = each_array_4[index];
			$$renderer.push(`<label class="check-field"><input type="checkbox"${attr("checked", draft.available_days.includes(index + 1), true)}${attr("value", index + 1)}/>${escape_html(day)}</label>`);
		}
		$$renderer.push(`<!--]--></div></fieldset> <h3>Portions and customizations</h3> <p class="muted">Prices are in paise. Extra ingredient units consume additional portions from this item’s
      stock; extra minutes affect preparation capacity.</p> <!--[-->`);
		const each_array_5 = ensure_array_like(groups);
		for (let index = 0, $$length = each_array_5.length; index < $$length; index++) {
			let group = each_array_5[index];
			$$renderer.push(`<fieldset class="option-group"><legend>Choice group ${escape_html(index + 1)}</legend> <div class="form-grid"><label class="field">Group name<input${attr("value", group.name)} required=""/></label><label class="field">Minimum selections<input type="number" min="0" max="5"${attr("value", group.min)}/></label><label class="field">Maximum selections<input type="number" min="1" max="6"${attr("value", group.max)}/></label></div> <!--[-->`);
			const each_array_6 = ensure_array_like(group.options);
			for (let $$index_5 = 0, $$length = each_array_6.length; $$index_5 < $$length; $$index_5++) {
				let option = each_array_6[$$index_5];
				$$renderer.push(`<div class="option-editor"><label class="field">Option<input${attr("value", option.label)} required=""/></label><label class="field">Extra paise<input type="number" min="0" max="10000" step="1"${attr("value", option.price)}/></label><label class="field">Extra minutes<input type="number" min="0" max="10"${attr("value", option.minutes)}/></label><label class="field">Extra stock units<input type="number" min="0" max="4"${attr("value", option.units)}/></label><label class="check-field"><input type="checkbox"${attr("checked", option.default, true)}/>Default</label><label class="check-field"><input type="checkbox"${attr("checked", option.active, true)}/>Enabled</label><button type="button" class="text-link">Remove option</button></div>`);
			}
			$$renderer.push(`<!--]--> <div class="actions"><button type="button" class="secondary">Add option</button><button type="button" class="text-link">Remove choice group</button></div></fieldset>`);
		}
		$$renderer.push(`<!--]--> <div class="actions"><button type="button" class="secondary">Add choice group</button><button class="primary"${attr("disabled", busy, true)}>Save food details</button></div> `);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></form></details>`);
	});
}
// src/lib/components/RewardCampaign.svelte
function RewardCampaign($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { campaigns } = $$props;
		let busy = false;
		$$renderer.push(`<section><h2>Campus Rewards campaigns</h2> <p class="notice">Fictional merchant-funded credits. These are proposed Campus benefits, not official Swiggy
    commercial terms. Already-held benefits remain valid.</p> <!--[-->`);
		const each_array = ensure_array_like(campaigns);
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let campaign = each_array[$$index];
			$$renderer.push(`<form class="panel"><h3>${escape_html(campaign.title)}</h3> <p>${escape_html(money(campaign.issued))} of ${escape_html(money(campaign.funding_limit))} issued in simulated value.</p> <div class="form-grid"><label class="field">Welcome credits<input name="welcome" type="number" min="0" max="5000"${attr("value", campaign.welcome)} required=""/></label><label class="field">Earn rate · basis points<input name="earn_bps" type="number" min="0" max="1000"${attr("value", campaign.earn_bps)} required=""/></label><label class="field">Maximum bill share · basis points<input name="redeem_bps" type="number" min="0" max="2000"${attr("value", campaign.redeem_bps)} required=""/></label><label class="field">Per-order maximum · credits<input name="max_redeem" type="number" min="0" max="10000"${attr("value", campaign.max_redeem)} required=""/></label><label class="field">Total funding cap · credits<input name="funding_limit" type="number"${attr("min", campaign.issued)}${attr("value", campaign.funding_limit)} required=""/></label><label class="field">Change reason<input name="reason" minlength="5" maxlength="200" required=""/></label><label class="check-field"><input name="active" type="checkbox"${attr("checked", campaign.active, true)}/>Accept new benefits</label></div> <button class="primary"${attr("disabled", busy, true)}>Save rewards campaign</button></form>`);
		}
		$$renderer.push(`<!--]-->`);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></section>`);
	});
}
// src/lib/domain/csv.ts
var bool = z.enum(["true", "false"]).transform((v) => v === "true");
z.object({
	id: z.uuid(),
	name: z.string().min(2).max(100),
	description: z.string().min(3).max(500),
	category: z.enum([
		"Breakfast",
		"Meals",
		"Rice",
		"Snacks",
		"Drinks",
		"Sweets"
	]),
	price: z.coerce.number().int().min(100).max(1e5),
	stock: z.coerce.number().int().min(0).max(1e4),
	vegetarian: bool,
	active: bool,
	station: z.enum([
		"hot",
		"griddle",
		"drinks"
	]),
	minutes: z.coerce.number().int().min(1).max(20),
	image: z.string().regex(/^[a-z0-9-]{1,80}$/)
});
// src/lib/components/MenuImport.svelte
function MenuImport($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let rows = [];
		let reason = "";
		$$renderer.push(`<details class="panel" style="margin-top:28px"><summary style="cursor:pointer;font-weight:800;min-height:44px">Review and import a menu CSV</summary> <p class="muted">Updates existing item IDs for this outlet. Stock means currently available units after holds.
    All rows are committed together; image keys must already belong to this outlet's registered
    local asset set. Use the food editor for options, dietary details and hours.</p> <a class="text-link" href="/templates/menu-import.csv" download="">Download editable CSV example</a><label class="field">CSV file · up to 60 KB<input type="file" accept=".csv,text/csv"/></label>`);
		if (rows.length) {
			$$renderer.push(`<!--[0--><p class="notice">${escape_html(rows.length)} rows validated. Review these replacements before applying.</p> <div class="table-wrap"><table><thead><tr><th>Item</th><th>Price · paise</th><th>Available stock</th><th>Station</th></tr></thead><tbody><!--[-->`);
			const each_array = ensure_array_like(rows);
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let row = each_array[$$index];
				$$renderer.push(`<tr><td>${escape_html(row.name)}</td><td>${escape_html(row.price)}</td><td>${escape_html(row.stock)}</td><td>${escape_html(row.station)}</td></tr>`);
			}
			$$renderer.push(`<!--]--></tbody></table></div> <label class="field">Authorized change reason<input${attr("value", reason)} minlength="5" maxlength="200"/></label><button class="primary"${attr("disabled", reason.trim().length < 5, true)}>Apply reviewed demo changes</button>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></details>`);
	});
}
// src/lib/components/POS.svelte
function POS($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { items } = $$props;
		let quantities = {};
		let slots = [];
		let selected = "";
		let busy = false;
		let tender = "cash";
		let query = "";
		let category = "All";
		let options = {};
		function changed() {
			slots = [];
			selected = "";
		}
		function configure(item, groupId, value) {
			const group = optionGroups(item).find((g) => g.id === groupId);
			options[item.id] = [...(options[item.id] ?? defaultOptions(item)).filter((id) => !group.options.some((o) => o.id === id)), ...value ? [value] : []];
			changed();
		}
		const lines = derived(() => items.filter((i) => quantities[i.id] > 0).map((i) => ({
			item_id: i.id,
			quantity: quantities[i.id],
			price: unitPrice(i, options[i.id] ?? defaultOptions(i)),
			options: options[i.id] ?? defaultOptions(i)
		})));
		const total = derived(() => lines().reduce((s, l) => s + l.quantity * l.price, 0));
		$$renderer.push(`<h2>Walk-in, connected.</h2> <p class="muted">Fictional POS. Stock and capacity use the same admission system as student orders.</p> <div class="checkout-grid pos-catalogue"><div class="panel"><label class="field">Search POS menu<input${attr("value", query)}${attr("disabled", busy, true)} placeholder="Dish name or keyword"/></label><label class="field">POS category`);
		$$renderer.select({
			value: category,
			disabled: busy
		}, ($$renderer) => {
			$$renderer.option({}, ($$renderer) => {
				$$renderer.push(`All`);
			});
			$$renderer.push(`<!--[-->`);
			const each_array = ensure_array_like([...new Set(items.map((i) => i.category))]);
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let c = each_array[$$index];
				$$renderer.option({}, ($$renderer) => {
					$$renderer.push(`${escape_html(c)}`);
				});
			}
			$$renderer.push(`<!--]-->`);
		});
		$$renderer.push(`</label> <!--[-->`);
		const each_array_1 = ensure_array_like(items.filter((i) => i.active && foodMatches(i, query) && true));
		for (let $$index_4 = 0, $$length = each_array_1.length; $$index_4 < $$length; $$index_4++) {
			let item = each_array_1[$$index_4];
			$$renderer.push(`<div class="cart-line"><div class="line-copy"><h3>${escape_html(item.name)}</h3> <span>${escape_html(money(unitPrice(item, options[item.id] ?? defaultOptions(item))))} · ${escape_html(item.stock)} available</span> <!--[-->`);
			const each_array_2 = ensure_array_like(optionGroups(item));
			for (let $$index_3 = 0, $$length = each_array_2.length; $$index_3 < $$length; $$index_3++) {
				let group = each_array_2[$$index_3];
				if (group.max > 1) {
					$$renderer.push(`<!--[0--><fieldset class="option-group"><legend>${escape_html(item.name)} · ${escape_html(group.name)} · ${escape_html(group.min)}–${escape_html(group.max)} choices</legend><!--[-->`);
					const each_array_3 = ensure_array_like(group.options.filter((o) => o.active !== false));
					for (let $$index_1 = 0, $$length = each_array_3.length; $$index_1 < $$length; $$index_1++) {
						let option = each_array_3[$$index_1];
						$$renderer.push(`<label class="check-field"><input type="checkbox"${attr("disabled", busy, true)}${attr("checked", (options[item.id] ?? defaultOptions(item)).includes(option.id), true)}/>${escape_html(option.label)}
                    ${escape_html(option.price ? "+" + money(option.price) : "")}</label>`);
					}
					$$renderer.push(`<!--]--></fieldset>`);
				} else {
					$$renderer.push(`<!--[-1--><label class="field">${escape_html(item.name)} · ${escape_html(group.name)}`);
					$$renderer.select({
						disabled: busy,
						value: (options[item.id] ?? defaultOptions(item)).find((id) => group.options.some((o) => o.id === id)) ?? "",
						onchange: (e) => configure(item, group.id, e.currentTarget.value)
					}, ($$renderer) => {
						if (group.min === 0) {
							$$renderer.push("<!--[0-->");
							$$renderer.option({ value: "" }, ($$renderer) => {
								$$renderer.push(`None`);
							});
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--><!--[-->`);
						const each_array_4 = ensure_array_like(group.options.filter((o) => o.active !== false));
						for (let $$index_2 = 0, $$length = each_array_4.length; $$index_2 < $$length; $$index_2++) {
							let option = each_array_4[$$index_2];
							$$renderer.option({ value: option.id }, ($$renderer) => {
								$$renderer.push(`${escape_html(option.label)}
                      ${escape_html(option.price ? "+" + money(option.price) : "")}`);
							});
						}
						$$renderer.push(`<!--]-->`);
					});
					$$renderer.push(`</label>`);
				}
				$$renderer.push(`<!--]-->`);
			}
			$$renderer.push(`<!--]--></div> <div class="stepper"><button${attr("aria-label", `Remove ${item.name}`)}${attr("disabled", !quantities[item.id], true)}>−</button><span>${escape_html(quantities[item.id] ?? 0)}</span><button${attr("disabled", (quantities[item.id] ?? 0) >= Math.min(10, item.stock), true)}${attr("aria-label", `Add ${item.name}`)}>+</button></div></div>`);
		}
		$$renderer.push(`<!--]--></div> <aside class="panel"><h2>${escape_html(money(total()))}</h2> <label class="field">Merchant-attested tender`);
		$$renderer.select({
			value: tender,
			disabled: busy
		}, ($$renderer) => {
			$$renderer.option({ value: "cash" }, ($$renderer) => {
				$$renderer.push(`Cash · recorded only`);
			});
			$$renderer.option({ value: "external_upi" }, ($$renderer) => {
				$$renderer.push(`External UPI · recorded only`);
			});
		});
		$$renderer.push(`</label> <p class="notice">Do not collect real money in this prototype. Neither tender is processed or verified by
      Swiggy.</p> `);
		if (slots.length) {
			$$renderer.push(`<!--[0--><label class="field">Ready window`);
			$$renderer.select({
				value: selected,
				disabled: busy,
				onchange: () => void 0
			}, ($$renderer) => {
				$$renderer.push(`<!--[-->`);
				const each_array_5 = ensure_array_like(slots);
				for (let $$index_5 = 0, $$length = each_array_5.length; $$index_5 < $$length; $$index_5++) {
					let slot = each_array_5[$$index_5];
					$$renderer.option({ value: slot }, ($$renderer) => {
						$$renderer.push(`${escape_html(new Date(slot).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }))}`);
					});
				}
				$$renderer.push(`<!--]-->`);
			});
			$$renderer.push(`</label><button class="primary full"${attr("disabled", busy, true)}>Confirm demo tender &amp; order</button>`);
		} else $$renderer.push(`<!--[-1--><button class="primary full"${attr("disabled", !lines().length, true)}>Check kitchen capacity</button>`);
		$$renderer.push(`<!--]-->`);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></aside></div> `);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
	});
}
// src/lib/components/DropsManager.svelte
function DropsManager($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { items, batches, orders, clock } = $$props;
		let busy = false;
		const start = derived(() => (/* @__PURE__ */ new Date(Math.ceil((new Date(clock.now).getTime() + 18e5) / 3e5) * 3e5 + 198e5)).toISOString().slice(0, 16));
		const end = derived(() => new Date((/* @__PURE__ */ new Date(start() + ":00+05:30")).getTime() + 12e5 + 198e5).toISOString().slice(0, 16));
		$$renderer.push(`<h2>A fresh batch, a feasible window.</h2> <p class="muted">Schedule a fictional menu batch. Online reservations use the normal preparation scheduler; no
  batch efficiency is assumed.</p> <form class="panel"><div class="field"><label for="title">Batch title</label><input name="title" id="title" minlength="3" maxlength="80" required="" placeholder="Afternoon samosa batch"/></div> <label class="field">Dish<select name="item"><!--[-->`);
		const each_array = ensure_array_like(items.filter((i) => i.active));
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let item = each_array[$$index];
			$$renderer.option({ value: item.id }, ($$renderer) => {
				$$renderer.push(`${escape_html(item.name)} · ${escape_html(item.stock)} units in stock`);
			});
		}
		$$renderer.push(`<!--]--></select></label> <div class="checkout-grid"><label class="field">Online portion cap<input type="number" name="cap" min="1" max="500" value="10" required=""/></label><label class="field">Protected walk-in item stock<input type="number" name="protected" min="0" max="500" value="5" required=""/></label></div> <div class="checkout-grid"><label class="field">Collection starts · Kolkata<input type="datetime-local" name="start"${attr("value", start())} step="300" required=""/></label><label class="field">Collection ends · Kolkata<input type="datetime-local" name="end"${attr("value", end())} step="300" required=""/></label></div> <button class="primary"${attr("disabled", busy, true)}>Schedule demo batch</button> <label class="field">Optional release time · Kolkata<input type="datetime-local" name="release" step="300"/></label></form> `);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <div class="table-wrap"><table><thead><tr><th>Batch</th><th>Window</th><th>Online cap</th><th>Confirmed portions</th><th>Admission</th></tr></thead><tbody>`);
		const each_array_1 = ensure_array_like(batches);
		if (each_array_1.length !== 0) {
			$$renderer.push("<!--[-->");
			for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
				let batch = each_array_1[$$index_1];
				$$renderer.push(`<tr><td>${escape_html(batch.title)}</td><td>${escape_html(time(batch.collection_start))}–${escape_html(time(batch.collection_end))}</td><td>${escape_html(batch.quantity_cap)}</td><td>${escape_html(orders.filter((o) => o.batch_id === batch.id && o.payment === "SUCCEEDED" && !["CANCELLED", "EXPIRED"].includes(o.status)).reduce((s, o) => s + o.items.reduce((s, i) => s + i.quantity, 0), 0))}</td><td><button${attr("disabled", !!batch.cancelled_at, true)}>${escape_html(batch.paused ? "Resume" : "Pause")}</button> <button${attr("disabled", !!batch.cancelled_at, true)}>${escape_html(batch.cancelled_at ? "Cancelled" : "Cancel new admission")}</button></td></tr>`);
			}
		} else $$renderer.push(`<!--[!--><tr><td colspan="5">No batches have been scheduled.</td></tr>`);
		$$renderer.push(`<!--]--></tbody></table></div>`);
	});
}
// src/routes/partner/[section]/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		let busy = false;
		const collected = derived(() => data.businessOrders.filter((o) => o.status === "COLLECTED"));
		const gov = derived(() => data.businessOrders.filter((o) => o.payment === "SUCCEEDED").reduce((s, o) => s + o.total, 0));
		$$renderer.push(`<section class="ops-page"><div class="ops-heading"><div><p class="eyebrow">CAMPUS PARTNER · FICTIONAL OPERATIONS</p> <h1>Campus Canteen</h1></div> `);
		Live($$renderer, {});
		$$renderer.push(`<!----></div> `);
		OpsNav($$renderer, { section: data.section });
		$$renderer.push(`<!---->`);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (data.section === "orders") {
			$$renderer.push(`<!--[0--><div class="section-heading"><h2>Every order, in the right hands.</h2> <a class="secondary" href="/display">Open token board</a></div> `);
			Tickets($$renderer, {
				orders: data.orders,
				jobs: data.jobs,
				clock: data.clock,
				canResolve: true
			});
			$$renderer.push(`<!---->`);
		} else if (data.section === "pos") {
			$$renderer.push("<!--[1-->");
			POS($$renderer, { items: data.items });
		} else if (data.section === "rewards") {
			$$renderer.push("<!--[2-->");
			RewardCampaign($$renderer, { campaigns: data.campaigns });
		} else if (data.section === "menu") {
			$$renderer.push(`<!--[3--><h2>Menu and availability</h2> `);
			MenuEditor($$renderer, { items: data.items });
			$$renderer.push(`<!----> <p class="muted">Fictional prices in paise. Updates apply to new checkouts; existing order snapshots are
      preserved.</p> <div class="table-wrap"><table><thead><tr><th>Dish</th><th>Category</th><th>Price (paise)</th><th>Availability</th></tr></thead><tbody><!--[-->`);
			const each_array = ensure_array_like(data.items);
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let item = each_array[$$index];
				$$renderer.push(`<tr><td>${escape_html(item.name)}</td><td>${escape_html(item.category)}</td><td><form><input type="number" name="price"${attr("aria-label", `Price for ${item.name}`)}${attr("value", item.price)} min="100" max="100000" step="1" required=""/><button${attr("disabled", busy, true)}>Save</button></form></td><td><button${attr("disabled", busy, true)}>${escape_html(item.active ? "Available · pause" : "Paused · enable")}</button></td></tr>`);
			}
			$$renderer.push(`<!--]--></tbody></table></div> `);
			MenuImport($$renderer, {});
			$$renderer.push(`<!---->`);
		} else if (data.section === "stock") {
			$$renderer.push(`<!--[4--><h2>Stock with a paper trail.</h2> <p class="muted">Adjustments require a reason. Checkout holds already reduce available stock.</p> <div class="table-wrap"><table><thead><tr><th>Dish</th><th>Available</th><th>Adjustment</th></tr></thead><tbody><!--[-->`);
			const each_array_1 = ensure_array_like(data.items);
			for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
				let item = each_array_1[$$index_1];
				$$renderer.push(`<tr><td>${escape_html(item.name)}</td><td>${escape_html(item.stock)}</td><td><form class="actions" style="margin:0"><input type="number" name="delta"${attr("aria-label", `Stock change for ${item.name}`)} placeholder="+/− units" min="-1000" max="1000" required=""/><input style="width:220px" name="reason"${attr("aria-label", `Reason for ${item.name}`)} placeholder="Adjustment reason" minlength="5" required=""/><button${attr("disabled", busy, true)}>Record</button></form></td></tr>`);
			}
			$$renderer.push(`<!--]--></tbody></table></div> <section class="panel"><h2>Latest 30 stock events</h2> <p class="muted">Actual fictional ledger entries, including checkout holds and releases. Business
        transactions retain their own immutable stock snapshot.</p> <div class="table-wrap"><table><thead><tr><th>Recorded</th><th>Food</th><th>Units</th><th>Reason</th></tr></thead><tbody><!--[-->`);
			const each_array_2 = ensure_array_like(data.ledger);
			for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
				let event = each_array_2[$$index_2];
				$$renderer.push(`<tr><td>${escape_html(new Date(event.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }))}</td><td>${escape_html(data.items.find((item) => item.id === event.item_id)?.name ?? "Other scoped fixture")}</td><td>${escape_html(event.delta > 0 ? "+" : "")}${escape_html(event.delta)}</td><td>${escape_html(event.reason)}</td></tr>`);
			}
			$$renderer.push(`<!--]--></tbody></table></div></section>`);
		} else if (data.section === "capacity") {
			$$renderer.push(`<!--[5--><h2>Room for every kind of customer.</h2> `);
			CapacitySnapshot($$renderer, { rows: data.capacity });
			$$renderer.push(`<!----> <p class="muted">Resources are fictional pilot assumptions. Pausing a station blocks new offers and flags
      affected commitments. Existing windows are never silently moved.</p> <div class="table-wrap"><table><thead><tr><th>Station</th><th>Parallel resources</th><th>Protected for walk-ins</th><th>Operation</th></tr></thead><tbody><!--[-->`);
			const each_array_3 = ensure_array_like(data.stations);
			for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
				let station = each_array_3[$$index_3];
				$$renderer.push(`<tr><td>${escape_html(station.id)}</td><td colspan="2"><form class="actions" style="margin:0"><label>Resources <input style="width:70px" type="number" name="parallel" min="1" max="20"${attr("value", station.parallel)} required=""/></label><label>Walk-in <input style="width:70px" type="number" name="walk_in" min="0" max="19"${attr("value", station.walk_in)} required=""/></label><button${attr("disabled", busy, true)}>Save</button></form></td><td><button${attr("disabled", busy, true)}>${escape_html(station.paused ? "Resume station" : "Pause station")}</button></td></tr>`);
			}
			$$renderer.push(`<!--]--></tbody></table></div> <aside class="notice" style="margin-top:24px">BreakSync reserves continuous minute intervals for preparation, then packing and handover.
      Digital admissions cannot consume the protected walk-in resource. Each reservation is
      rechecked and committed in one PostgreSQL transaction.</aside>`);
		} else if (data.section === "drops") {
			$$renderer.push("<!--[6-->");
			DropsManager($$renderer, {
				items: data.items,
				batches: data.batches,
				orders: data.orders,
				clock: data.clock
			});
		} else if (data.section === "business") {
			$$renderer.push(`<!--[7--><h2>From recorded orders. No invented sales.</h2> <div class="metric-row"><div class="panel"><strong>${escape_html(collected().length)}</strong><span>Collected demo orders</span></div> <div class="panel"><strong>${escape_html(money(gov()))}</strong><span>Recorded paid demo GOV</span></div> <div class="panel"><strong>${escape_html(data.orders.filter((o) => o.delayed).length)}</strong><span>Orders with delay flags</span></div></div> <p class="notice">All numbers come from this fictional local dataset (latest 200 orders). GOV is not revenue or
      profit. No settlement or measured queue waiting time is implied.</p> <div class="actions"><button class="secondary">Export recorded orders CSV</button><a class="secondary" href="/twin">Open Campus Twin</a><a class="secondary" href="/control/economics">Edit business assumptions</a></div> <h2 style="margin-top:36px">Reported order issues</h2> `);
			const each_array_4 = ensure_array_like(data.feedback);
			if (each_array_4.length !== 0) {
				$$renderer.push("<!--[-->");
				for (let $$index_4 = 0, $$length = each_array_4.length; $$index_4 < $$length; $$index_4++) {
					let f = each_array_4[$$index_4];
					$$renderer.push(`<div class="panel"><p>${escape_html(f.message)}</p> <p class="status-pill">${escape_html(f.resolved ? "Resolved" : "Open")}</p> `);
					if (!f.resolved) $$renderer.push(`<!--[0--><form><label class="field">Resolution note<input name="reason" minlength="5" maxlength="200" required=""/></label><button class="secondary"${attr("disabled", busy, true)}>Resolve issue</button> <p class="muted">Records issue resolution. Any refund or prepared-food disposal must still use the
              authorized order action.</p></form>`);
					else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> <small>${escape_html(new Date(f.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }))}</small></div>`);
				}
			} else $$renderer.push(`<!--[!--><p class="muted">No issues have been recorded.</p>`);
			$$renderer.push(`<!--]-->`);
		} else if (data.section === "settings") $$renderer.push(`<!--[8--><h2>Set the canteen rhythm.</h2> <p class="muted">Seed hours reflect the official ANITS page. Working days and holiday dates below are editable
      model assumptions.</p> <form class="panel"><div class="field"><label for="open">Open · minutes after midnight, Kolkata</label><input id="open" name="open" type="number"${attr("value", data.outlet.open_minute)} min="0" max="1439" required=""/></div> <div class="field"><label for="close">Close · minutes after midnight, Kolkata</label><input id="close" name="close" type="number"${attr("value", data.outlet.close_minute)} min="1" max="1440" required=""/></div> <div class="field"><label for="days">Working days (1=Mon … 7=Sun, comma separated)</label><input id="days" name="days"${attr("value", data.outlet.working_days.join(","))} required="" pattern="[1-7](,[1-7])*"/></div> <div class="field"><label for="holidays">Holidays · YYYY-MM-DD, comma separated</label><input id="holidays" name="holidays"${attr("value", data.outlet.holidays.join(","))}/></div> <label class="field">Merchant model: maximum ready-to-handover hold · minutes<input name="hold" type="number" min="1" max="60"${attr("value", data.outlet.max_ready_hold_minutes)} required=""/></label> <p class="muted">Fictional configurable policy. Actual dish safety and freshness limits require merchant
        validation. Expired prepared orders need explicit disposition; they are never restocked
        automatically.</p> <label><input name="paused" type="checkbox"${attr("checked", data.outlet.paused, true)}/> Pause all new admissions</label><button class="primary full" style="margin-top:20px"${attr("disabled", busy, true)}>Save operating settings</button></form>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></section>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map