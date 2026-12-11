import { y as escape_html } from "../../../chunks/server2.js";
// src/routes/campus/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		$$renderer.push(`<section class="page narrow"><p class="eyebrow">YOUR CAMPUS, A LITTLE CLOSER</p> <h1>A familiar place.<br/>A better break.</h1> <div class="panel"><h2>ANITS canteen · concept model</h2> <p>The official cafeteria page describes a 3,410 sq ft canteen serving students and staff at
      subsidized prices, open 9:00 am–5:30 pm on working days.</p> <a class="text-link" href="https://www.anits.edu.in/cafe.php" target="_blank" rel="noreferrer">Source: ANITS cafeteria · checked 1 Dec 2026</a> <hr/> <h3>What’s real, and what’s illustrative?</h3> <p>Those institution-level facts are sourced. Every dish, price, stock balance, counter, station,
      working-day pattern and break window in this private prototype is a fictional model. This
      project has no approval or endorsement from ANITS or Swiggy.</p> <div class="actions"><a href="/campus/map" class="secondary">Collection schematic</a><a href="/beyond-campus" class="secondary">Beyond campus · provider status</a></div></div> <div class="panel"><h2>Order ahead. Collect here.</h2> <ol style="line-height:2"><li>Choose food from Campus Canteen.</li> <li>Reserve a feasible collection window.</li> <li>Complete the clearly labelled demo payment.</li> <li>Wait for the kitchen’s ready update.</li> <li>Show your private pickup pass at ${escape_html(data.pickupCounter)}.</li></ol> <p class="muted">This is a proposed self-pickup experience. There is no delivery address, rider, real payment
      or guaranteed waiting-time reduction.</p></div> <section class="panel" id="imagery"><h2>Food imagery and assumptions</h2> <p>All 48 dish photographs are generated demonstration images, created for this private concept.
      They do not depict actual ANITS dishes or verify ingredients, portion sizes, packaging or
      availability. Every menu and price is fictional; allergen information requires canteen
      confirmation.</p></section></section>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map