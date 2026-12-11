import { y as escape_html } from "./server2.js";
import "./index-server.js";
import { r as refreshAll } from "./navigation.js";
import "@supabase/supabase-js";
// src/lib/components/Live.svelte
function Live($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let state = "Connecting";
		let { refresh = () => refreshAll() } = $$props;
		$$renderer.push(`<span class="live-label" role="status">${escape_html(state)}</span>`);
	});
}
export { Live as t };

//# sourceMappingURL=Live.js.map