<script lang="ts">
  import { money, time } from '#lib/domain/model.ts';
  import { foodImage } from '#lib/domain/food.ts';
  import { useCart } from '#lib/cart.svelte.ts';
  import FoodCard from '#lib/components/FoodCard.svelte';
  import { page } from '$app/state';
  import { goto } from '$app/navigation';
  import { buildMeals } from '#lib/domain/meals.ts';
  import { act } from '#lib/client.ts';
  import { unitPrice, defaultOptions } from '#lib/domain/food.ts';
  let { data } = $props();
  const cart = useCart();
  const max = $derived(
    Math.max(1, Math.min(1000, Number(page.url.searchParams.get('budget')) || 80)) * 100,
  );
  const mode = $derived(page.url.searchParams.get('mode') || 'best');
  const vegetarian = $derived(page.url.searchParams.get('veg') === '1');
  const combos = $derived(
    buildMeals(
      data.items.filter((i) => !vegetarian || i.vegetarian),
      max,
      mode,
    ),
  );
  let checked = $state<Record<string, string>>({});
  function keyFor(ids: string[]) {
    return [data.user?.id, data.clock?.revision, ...ids].join(':');
  }
  async function check(ids: string[]) {
    const key = keyFor(ids);
    checked[key] = 'Checking…';
    try {
      const slots = await act('offers', {
        lines: ids.map((id) => {
          const i = data.items.find((row) => row.id === id)!;
          return {
            item_id: id,
            quantity: 1,
            options: defaultOptions(i),
            price: unitPrice(i, defaultOptions(i)),
          };
        }),
      });
      checked[key] = slots.length
        ? (Date.parse(slots[0]) - Date.parse(data.clock?.now ?? '') <= data.breakMinutes * 60000
            ? 'Available within your current break: '
            : 'Next verified opportunity: ') +
          new Date(slots[0]).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
        : 'Currently unavailable for pickup';
    } catch {
      checked[key] = 'Could not check pickup. Try again.';
    }
  }
  const singles = $derived(combos.filter((meal) => meal.ids.length === 1));
  const combinations = $derived(combos.filter((meal) => meal.ids.length > 1));
</script>

{#snippet pickup(ids: string[])}{#if data.role === 'student'}<button
      class="secondary"
      disabled={checked[keyFor(ids)] === 'Checking…'}
      onclick={() => check(ids)}
    >
      Check pickup
    </button><small role="status">
      {checked[keyFor(ids)] ?? 'Within budget · collection not checked'}
    </small>{/if}{/snippet}
<section class="page">
  <p class="eyebrow">BUDGET BUILDER</p>
  <h1>A satisfying break. Within your budget.</h1>
  <p class="muted">
    Individual favourites and thoughtfully paired meals at current prices. No made-up discounts.
  </p>
  <form
    class="quickpick-form panel"
    method="GET"
    onsubmit={(event) => {
      event.preventDefault();
      const params = new URLSearchParams(
        new FormData(event.currentTarget) as unknown as Record<string, string>,
      );
      void goto('?' + params);
    }}
  >
    <label class="field">
      Your budget · ₹<input
        type="number"
        name="budget"
        min="1"
        max="1000"
        value={max / 100}
        required
      />
    </label><label class="field">
      What sounds good?<select name="mode" value={mode}>
        <option value="best">Best within budget</option><option value="snack">
          Quick snack
        </option><option value="breakfast">Breakfast</option><option value="meal">
          Filling meal
        </option><option value="drink">Meal and drink</option>
      </select>
    </label><label class="check-field">
      <input type="checkbox" name="veg" value="1" checked={vegetarian} />Vegetarian only
    </label><button class="primary">Find combinations</button>
  </form>
  <div class="quick-budget">
    {#each [20, 30, 40, 50, 60, 80, 100, 150] as budget (budget)}<a
        aria-current={max === budget * 100 ? 'true' : undefined}
        href={`/food/budget?budget=${budget}&mode=${mode}${vegetarian ? '&veg=1' : ''}`}
      >
        ₹{budget}
      </a>{/each}
  </div>
  <p class="notice">
    Within budget · pickup availability is checked separately. {#if !data.user}<a
        href="/demo/start"
      >
        Start student demo
      </a> to check collection.{/if}
  </p>
  {#if singles.length}<h2>Good on their own</h2>
    <div class="food-grid">
      {#each singles as meal (meal.ids[0])}<div>
          <FoodCard
            item={data.items.find((item) => item.id === meal.ids[0])!}
            slot={meal.slot ?? undefined}
          />{@render pickup(meal.ids)}
        </div>{/each}
    </div>{/if}
  {#if combinations.length}<h2 style="margin-top:36px">Better together, still within budget.</h2>
    <div class="budget-meals">
      {#each combinations as meal (meal.ids.join(':'))}<article class="meal-card">
          <div class="meal-photos">
            {#each meal.ids as id (id)}{@const item = data.items.find(
                (item) => item.id === id,
              )!}<img
                src={foodImage(item.image)}
                alt={item.name}
                width="120"
                height="90"
                loading="lazy"
              />{/each}
          </div>
          <div>
            <h2>
              {meal.ids.map((id) => data.items.find((item) => item.id === id)!.name).join(' + ')}
            </h2>
            <strong>{money(meal.total)}</strong>
            <p>
              {money(max - meal.total)} left in your budget{#if meal.slot}
                · Collect {time(meal.slot)}{/if}
            </p>
            {@render pickup(meal.ids)}
            <button
              class="secondary"
              onclick={() =>
                cart.bundle(meal.ids.map((id) => data.items.find((item) => item.id === id)!))}
            >
              {meal.ids.length === 2 ? 'Add this pair' : 'Add this meal'}
            </button>
          </div>
        </article>{/each}
    </div>{/if}
  {#if !combos.length}<div class="empty warm-empty">
      <h2>No meal fits these choices right now.</h2>
      <p>
        Try a different budget, preference or a later break. We won’t recommend an unavailable
        collection.
      </p>
      <a class="secondary" href="/explore">Explore the menu</a>
    </div>{/if}
</section>
