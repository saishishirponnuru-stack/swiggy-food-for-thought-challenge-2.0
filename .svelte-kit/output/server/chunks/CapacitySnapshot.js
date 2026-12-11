import { _ as run, n as attr_style, o as ensure_array_like, y as escape_html } from "./server2.js";
import "./index-server.js";
import { r as time } from "./model.js";
// src/lib/components/CapacitySnapshot.svelte
function CapacitySnapshot($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { rows } = $$props;
		let station = run(() => rows[0]?.id ?? "");
		$$renderer.push(`<section class="panel"><div class="section-heading"><div><p class="eyebrow">ACTUAL LOCAL COMMITMENTS</p> <h2>Committed versus available</h2></div> <label class="field">Capacity station`);
		$$renderer.select({
			"aria-label": "Capacity station",
			value: station
		}, ($$renderer) => {
			$$renderer.push(`<!--[-->`);
			const each_array = ensure_array_like([...new Set(rows.map((r) => r.id))]);
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let id = each_array[$$index];
				$$renderer.option({}, id);
			}
			$$renderer.push(`<!--]-->`);
		});
		$$renderer.push(`</label></div> <p class="muted">Next hour, five-minute intervals. Booked is the peak occupied resource count; remaining is the
    lowest free count in each interval. Pending checkout holds count. Paused stations admit nothing.</p> <div class="table-wrap"><table><thead><tr><th>Interval starts</th><th>Resources</th><th>Peak booked</th><th>Total remaining</th><th>Digital remaining</th><th>Protected allocation</th></tr></thead><tbody><!--[-->`);
		const each_array_1 = ensure_array_like(rows.filter((r) => r.id === station));
		for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
			let row = each_array_1[$$index_1];
			$$renderer.push(`<tr><td>${escape_html(time(row.bucket_at))}</td><td>${escape_html(row.parallel)}</td><td><span class="capacity-meter"${attr_style(`--occupied:${Math.min(100, row.booked_peak / row.parallel * 100)}%`)}>${escape_html(row.booked_peak)}</span></td><td>${escape_html(row.paused ? 0 : row.total_left)}</td><td>${escape_html(row.digital_left)}</td><td>${escape_html(row.walk_in)}</td></tr>`);
		}
		$$renderer.push(`<!--]--></tbody></table></div> <p class="muted">This is a resource snapshot, not a promise for a whole order. Admission still checks every
    required preparation minute, packing and pickup together.</p></section>`);
	});
}
export { CapacitySnapshot as t };

//# sourceMappingURL=CapacitySnapshot.js.map