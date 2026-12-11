<script lang="ts">
  import FoodCard from '#lib/components/FoodCard.svelte';
  import { time } from '#lib/domain/model.ts';
  let { data } = $props();
  const reasons: Record<string, string> = {
    INVALID: 'Enter a budget between ₹1 and ₹1,000.',
    PAUSED: 'The canteen has paused new orders. Please check again shortly.',
    BUDGET: 'No dishes fit this budget. Try a higher amount or explore value picks.',
    STOCK: 'The dishes in your budget are sold out for online collection.',
    CLOSED:
      'The canteen has no collection during the next two hours. Check its working days and opening hours.',
    BREAK_TOO_SHORT:
      'Your break ends before the earliest available collection. Try a longer break.',
    COLLECTION_CAPACITY: 'The collection counter has no free handover in this break.',
    PREPARATION_CAPACITY: 'The kitchen has no preparation capacity in this break.',
    CAPACITY:
      'No compatible kitchen and collection capacity is available in this break. Try a later time.',
  };
</script>

<section class="page">
  <a href="/explore" class="text-link">← Explore food</a>
  <div class="experience-heading">
    <div>
      <p class="eyebrow">QUICKPICK · BREAKSYNC</p>
      <h1>Food that fits your break.</h1>
      <p>Tell us your time and budget. We’ll check stock, preparation and collection together.</p>
    </div>
    <span class="experience-symbol">◷</span>
  </div>
  <form class="quickpick-form panel" method="GET">
    <label class="field">
      Time available<select name="minutes" value={data.minutes}>
        {#each [10, 15, 20, 30, 45, 60] as minutes (minutes)}<option value={minutes}>
            {minutes} minutes
          </option>{/each}
      </select>
    </label><label class="field">
      Budget · ₹<input
        name="budget"
        type="number"
        min="1"
        max="1000"
        step="1"
        value={data.max}
        required
      />
    </label><label class="check-field">
      <input name="veg" value="1" type="checkbox" />Vegetarian only
    </label><button class="primary">Find my food</button>
  </form>
  <div class="quick-budget">
    {#each [30, 50, 80, 100] as budget (budget)}<a
        href={`/food/quickpick?minutes=${data.minutes}&budget=${budget}`}
      >
        Under ₹{budget}
      </a>{/each}<span>Campus time {time(data.now)}</span>
  </div>
  {#if data.candidates.length}<div class="section-heading">
      <h2>{data.candidates.length} options for this break</h2>
      <span class="muted">Availability is checked again at checkout</span>
    </div>
    <div class="food-grid">
      {#each data.candidates as candidate (candidate.item.id)}<FoodCard
          item={candidate.item}
          slot={candidate.slot}
        />{/each}
    </div>{:else}<div class="empty warm-empty">
      <h2>No collection fits this break yet.</h2>
      <p>{reasons[data.reason ?? 'CAPACITY']}</p>
      {#if data.next_collection}<p>
          Next collection preference: <strong>{time(data.next_collection)}</strong>. Food still
          needs an available kitchen window.
        </p>{/if}
      <p class="muted">
        Canteen hours: {data.outletHours} IST. {#if !data.operating?.open && data.operating?.next}Next
          operating window: {data.operating.next}.{/if}
      </p>
      <a class="secondary" href="/food/budget">Plan a meal for later</a>
      <a class="secondary" href="/explore">Explore the full menu</a>
    </div>{/if}
</section>
