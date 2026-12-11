import { m as attr, y as escape_html } from "../../chunks/server2.js";
import { t as page } from "../../chunks/state.js";
// src/routes/+error.svelte
function _error($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		$$renderer.push(`<section class="page narrow"><p class="eyebrow">LET’S GET YOU BACK</p> <h1>${escape_html(page.error?.status === 401 ? "Sign in to continue." : page.error?.status === 403 ? "This area needs a different membership." : "Something needs attention.")}</h1> <p class="notice">${escape_html(page.error?.message)}</p> <div class="actions"><a class="primary"${attr("href", page.error?.status === 401 ? "/login" : "/")}>${escape_html(page.error?.status === 401 ? "Sign in" : "Back to food")}</a><a class="secondary" href="/profile">Your account</a></div></section>`);
	});
}
export { _error as default };

//# sourceMappingURL=_error.svelte.js.map