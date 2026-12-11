import { y as escape_html } from "../../../chunks/server2.js";
// src/routes/login/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { form } = $$props;
		$$renderer.push(`<section class="auth-layout"><div class="auth-art"><img src="/food/photos/masala-dosa.webp" width="960" height="960" alt="Generated demonstration photograph of masala dosa and chutneys"/> <p class="eyebrow">A BETTER CAMPUS BREAK</p> <h1>Your lunch.<br/>On your time.</h1> <p>Pick something good. Choose a collection window. Make the most of your break.</p></div> <div class="auth-form"><p class="eyebrow">WELCOME TO CAMPUS</p> <h2>Good food starts here.</h2> <p class="muted">Sign in to this private local demonstration. Campus verification is simulated.</p> <form method="POST"><label for="email">Demo email</label><input id="email" name="email" type="email" autocomplete="username" placeholder="student@campus.test" required=""/><label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password" required="" minlength="8"/>`);
		if (form?.message) $$renderer.push(`<!--[0--><p class="error" role="alert">${escape_html(form.message)}</p>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--><button class="primary full">Sign in</button></form> <p><a href="/demo/start">Try the local student demo without typing credentials →</a></p></div></section>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map