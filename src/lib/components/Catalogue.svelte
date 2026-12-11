<script lang="ts">
  import { Search, Leaf, SlidersHorizontal, Utensils } from '@lucide/svelte';
  import { onMount } from 'svelte';
  import { page } from '$app/state';
  import type { Item } from '#lib/domain/model.ts';
  import { foodMatches } from '#lib/domain/search.ts';
  import { foodImage, unitPrice } from '#lib/domain/food.ts';
  import FoodCard from './FoodCard.svelte';
  let {
    items,
    user,
    compact = false,
  }: { items: Item[]; user: unknown; compact?: boolean } = $props();
  let query = $state(page.url.searchParams.get('q') ?? ''),
    search = $state(''),
    category = $state('All'),
    veg = $state(false),
    max = $state(200),
    diet = $state('all'),
    sort = $state('featured'),
    available = $state(false),
    recent = $state([] as string[]),
    showRecent = $state(false);
  const categories = $derived([
    'All',
    ...new Set(items.filter((i) => i.active).map((i) => i.category)),
  ]);
  const clock = $derived(page.data.clock?.now ? new Date(page.data.clock.now) : null);
  const minute = $derived(
    clock
      ? Number(
          clock.toLocaleString('en-GB', {
            timeZone: 'Asia/Kolkata',
            hour: '2-digit',
            hour12: false,
          }),
        ) *
          60 +
          Number(clock.toLocaleString('en-GB', { timeZone: 'Asia/Kolkata', minute: '2-digit' }))
      : null,
  );
  const isoDay = $derived(
    clock
      ? Number(
          new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short' })
            .format(clock)
            .replace('Mon', '1')
            .replace('Tue', '2')
            .replace('Wed', '3')
            .replace('Thu', '4')
            .replace('Fri', '5')
            .replace('Sat', '6')
            .replace('Sun', '7'),
        )
      : null,
  );
  const vendor = $derived(page.data.vendors?.[0]);
  const campusDate = $derived(
    clock
      ? new Intl.DateTimeFormat('en-CA', {
          timeZone: 'Asia/Kolkata',
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
        }).format(clock)
      : '',
  );
  const vendorOpen = $derived(
    vendor &&
      minute !== null &&
      isoDay !== null &&
      !vendor.paused &&
      minute >= vendor.open_minute &&
      minute < vendor.close_minute &&
      vendor.working_days.includes(isoDay) &&
      !vendor.holidays.includes(campusDate),
  );
  const filtered = $derived(
    items
      .filter(
        (i) =>
          i.active &&
          foodMatches(i, search) &&
          (category === 'All' || i.category === category) &&
          (!veg || i.vegetarian) &&
          (diet === 'all' || i.dietary === diet) &&
          unitPrice(i) <= max * 100 &&
          (!available ||
            (vendorOpen &&
              minute !== null &&
              isoDay !== null &&
              i.available_days.includes(isoDay) &&
              i.stock > i.walk_in_stock &&
              minute >= i.available_from &&
              minute < i.available_to)),
      )
      .sort((a, b) =>
        sort === 'price'
          ? unitPrice(a) - unitPrice(b)
          : sort === 'fast'
            ? a.minutes - b.minutes
            : a.sort - b.sort,
      ),
  );
  $effect(() => {
    const next = query;
    const timer = setTimeout(() => (search = next), 150);
    return () => clearTimeout(timer);
  });
  const key = $derived('campus-searches:' + ((user as { id?: string } | null)?.id ?? 'guest'));
  onMount(() => {
    try {
      recent = JSON.parse(localStorage.getItem(key) ?? '[]')
        .filter((s: unknown) => typeof s === 'string')
        .slice(0, 5);
    } catch {
      recent = [];
    }
  });
  function remember() {
    showRecent = false;
    if (query.trim()) {
      recent = [query.trim(), ...recent.filter((s) => s !== query.trim())].slice(0, 5);
      try {
        localStorage.setItem(key, JSON.stringify(recent));
      } catch {
        /* Storage is optional. */
      }
    }
  }
  function reset() {
    query = '';
    search = '';
    category = 'All';
    veg = false;
    max = 200;
    diet = 'all';
    available = false;
  }
</script>

{#if !compact}<section class="discovery-top">
    <div class="section-heading">
      <div>
        <p class="eyebrow">YOUR CANTEEN, YOUR CRAVINGS</p>
        <h2>What are you in the mood for?</h2>
      </div>
      <a class="text-link" href="/explore">Explore all food →</a>
    </div>
    <div class="category-rail">
      {#each categories.filter((c) => c !== 'All') as c (c)}{@const image =
          items.find((i) => i.active && i.category === c)?.image ?? 'dosa'}<button
          class:chosen={category === c}
          aria-pressed={category === c}
          onclick={() => (category = category === c ? 'All' : c)}
        >
          <img src={foodImage(image)} alt="" width="96" height="96" loading="lazy" /><span>
            {c === 'Drinks' ? 'Beverages' : c}
          </span>
        </button>{/each}<button
        class="budget-category"
        onclick={() => {
          max = 50;
          category = 'All';
        }}
      >
        <span>₹50</span><strong>Value picks</strong>
      </button>
    </div>
  </section>{/if}
<section class="menu-section" id="menu">
  <div class="section-heading">
    <div>
      <p class="eyebrow">CAMPUS CANTEEN · {page.data.pickupCounter}</p>
      <h2>{compact ? 'Explore the menu' : 'A good break starts here.'}</h2>
      <p class="muted catalogue-disclosure">
        Fictional campus menu and prices. AI-generated demonstration food photos. <a
          href="/campus#imagery"
        >
          About the imagery
        </a>
      </p>
    </div>
    <span class="result-count">{filtered.length} dishes</span>
  </div>
  <div class="filter-bar">
    <div class="search">
      <Search size={20} /><input
        aria-label="Search food"
        bind:value={query}
        onfocus={() => (showRecent = true)}
        onkeydown={(event) => {
          if (event.key === 'Enter') remember();
          if (event.key === 'Escape') showRecent = false;
        }}
        placeholder="Search dosa, meals, chai…"
      />{#if query}<button
          class="search-clear"
          aria-label="Clear search"
          onclick={() => {
            query = '';
            search = '';
          }}
        >
          ×
        </button>{/if}
    </div>
    <button class="filter" class:chosen={veg} aria-pressed={veg} onclick={() => (veg = !veg)}>
      <Leaf size={16} />Veg only
    </button><label class="filter">
      Under ₹<select aria-label="Maximum price" bind:value={max}>
        {#each [30, 50, 100, 200] as value (value)}<option {value}>{value}</option>{/each}
      </select>
    </label><label class="filter">
      <SlidersHorizontal size={16} /><select aria-label="Sort food" bind:value={sort}>
        <option value="featured">Curated order</option><option value="price">
          Price: low to high
        </option><option value="fast">Preparation time</option>
      </select>
    </label>
  </div>
  {#if showRecent && recent.length}<div class="recent-searches">
      <span>Recent searches</span>{#each recent as term (term)}<button
          onclick={() => {
            query = term;
            remember();
          }}
        >
          {term}
        </button>{/each}<button
        onclick={() => {
          recent = [];
          localStorage.removeItem(key);
        }}
      >
        Clear history
      </button>
    </div>{/if}
  <div class="tabs categories">
    {#each categories as c (c)}<button
        class:active={category === c}
        aria-pressed={category === c}
        onclick={() => (category = c)}
      >
        {c}
      </button>{/each}
  </div>
  <div class="secondary-filters">
    <label>
      <input type="checkbox" bind:checked={available} disabled={minute === null} />Available at
      campus time
    </label><label>
      Dietary choice <select aria-label="Dietary choice" bind:value={diet}>
        <option value="all">All food</option><option value="veg">Vegetarian</option><option
          value="egg"
        >
          Contains egg
        </option><option value="nonveg">Non vegetarian</option>
      </select>
    </label><a href="/food/quickpick">Fits your next break →</a>
  </div>
  <p class="sr-only" role="status">{filtered.length} matching dishes</p>
  <div class="food-grid">
    {#each filtered as item (item.id)}<FoodCard {item} />{/each}
  </div>
  {#if !filtered.length}<div class="empty">
      <Utensils />
      <h3>No matches on this menu.</h3>
      <p>Try another dish name, category or budget.</p>
      <button class="secondary" onclick={reset}>Clear filters</button>
    </div>{/if}
</section>
