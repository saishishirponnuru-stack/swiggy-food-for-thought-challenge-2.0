import { m as attr, o as ensure_array_like, y as escape_html } from "../../../../chunks/server2.js";
// src/routes/campus/map/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		function wrap(name) {
			return name.split(/\s+/).flatMap((word) => word.match(/.{1,16}/g) ?? []).reduce((lines, word) => {
				const last = lines.at(-1);
				if (last && last.length + word.length < 16) lines[lines.length - 1] = last + " " + word;
				else lines.push(word);
				return lines;
			}, []);
		}
		$$renderer.push(`<section class="page narrow"><p class="eyebrow">ILLUSTRATIVE COLLECTION SCHEMATIC</p> <h1>Find your way to a good break.</h1> <p class="notice">This is a labelled process schematic, not a measured campus map or navigation route. The real
    collection layout needs college and merchant validation.</p> <svg viewBox="0 0 800 430" role="img"${attr("aria-label", `Illustrative canteen schematic: entry on the left, walk-in queue above, kitchen at the back, ${data.pickupCounter} pickup on the right, seating below`)} style="width:100%;background:#f7f7f8;border:1px solid #e9e9eb;border-radius:18px"><rect x="60" y="50" width="680" height="330" rx="16" fill="white" stroke="#bbb" stroke-width="2"></rect><rect x="225" y="70" width="320" height="80" rx="10" fill="#e6eedf"></rect><text x="385" y="116" text-anchor="middle" font-size="22" fill="#304d30">Kitchen · staff only</text><rect x="570" y="170" width="140" height="110" rx="12" fill="#fff2e9" stroke="#c83f00" stroke-width="2"></rect><text x="640" y="202" text-anchor="middle" font-size="14" fill="#9a3100"><!--[-->`);
		const each_array = ensure_array_like(wrap(data.pickupCounter));
		for (let index = 0, $$length = each_array.length; index < $$length; index++) {
			let line = each_array[index];
			$$renderer.push(`<tspan x="640"${attr("dy", index ? 18 : 0)}>${escape_html(line)}</tspan>`);
		}
		$$renderer.push(`<!--]--></text><text x="640" y="268" text-anchor="middle" font-size="16" fill="#555">Pickup</text><rect x="230" y="185" width="270" height="45" rx="10" fill="#f2f2f2"></rect><text x="365" y="214" text-anchor="middle" font-size="18" fill="#555">Walk-in billing queue</text><rect x="220" y="280" width="300" height="70" rx="10" fill="#f5eedb"></rect><text x="370" y="323" text-anchor="middle" font-size="20" fill="#6d572c">Seating</text><text x="115" y="236" text-anchor="middle" font-size="20" fill="#333">Entry</text><path d="M135 252H555" fill="none" stroke="#c83f00" stroke-width="3" stroke-dasharray="8 8"></path></svg> <p class="muted" style="margin-top:20px">Collect only after the order says ready. Present the pickup QR or manual code; the operator
    confirms the handover online.</p> <div class="collection-steps"><article><b>1</b> <h2>Wait for Ready</h2> <p>Follow your live order screen. A preferred collection time is an estimate.</p></article> <article><b>2</b> <h2>Head to ${escape_html(data.pickupCounter)}</h2> <p>Use the collection line in this illustrative layout. Ask the canteen team about the actual
        counter.</p></article> <article><b>3</b> <h2>Show your private pass</h2> <p>The authorized operator checks your food and confirms a single-use handover.</p></article></div> <a class="primary" href="/orders">Open my orders</a></section>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map