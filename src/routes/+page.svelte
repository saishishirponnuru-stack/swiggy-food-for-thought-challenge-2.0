<script lang="ts">
  import Catalogue from '#lib/components/Catalogue.svelte';
  import { Clock3, ShoppingBag, ShieldCheck, Coins, Users, Sparkles } from '@lucide/svelte';
  import { unitPrice } from '#lib/domain/food.ts';
  import FoodCard from '#lib/components/FoodCard.svelte';
  import { money, time } from '#lib/domain/model.ts';
  let { data } = $props();
</script>

<div class="page">
  <section class="break-hero">
    <div class="hero-copy">
      <p class="eyebrow">ANITS · YOUR CAMPUS, YOUR CANTEEN</p>
      <h1>Less waiting.<br /><span>More break.</span></h1>
      <p>Order ahead. Collect on campus.<br />Keep the best part of your break for you.</p>
      <a
        href={data.user ? `/food/quickpick?minutes=${data.breakMinutes}` : '/explore'}
        class="primary"
      >
        Find food for my break
      </a>
      <a class="hero-secondary" href={data.user ? '/explore' : '/demo/start'}>
        {data.user ? 'Explore menu' : 'Try the student demo'} →
      </a>
      <div class="hero-meta">
        <ShoppingBag size={17} /> Order ahead <span>·</span> Collect on campus
      </div>
    </div>
    <div class="hero-art">
      <img
        src="/food/photos/masala-dosa.webp"
        alt="Crisp masala dosa with sambar and chutneys, generated demonstration food photography"
        fetchpriority="high"
        width="960"
        height="720"
      />
      <div class="break-note">
        <Clock3 size={22} />
        <div>
          <strong>Your food. Your collection window.</strong><small>
            Planned around the kitchen, not a timer
          </small>
        </div>
      </div>
    </div>
  </section>
  <div class="promise-strip">
    <span><Clock3 size={18} /> Capacity-aware pickup</span><span>
      <ShoppingBag size={18} /> Canteen collection. No delivery fee.
    </span><span><ShieldCheck size={18} /> Private simulated checkout</span>
  </div>
  {#if data.catalogueError}<p class="error" role="alert">{data.catalogueError}</p>{/if}
  <nav class="feature-rail" aria-label="Campus experiences">
    <a href="/food/quickpick" class="feature-quick">
      <Clock3 size={28} />
      <strong>QuickPick</strong><span>A short break? Find what fits.</span><b aria-hidden="true">
        ↗
      </b>
    </a><a href="/food/budget" class="feature-budget">
      <Coins size={28} />
      <strong>Budget Builder</strong><span>Good food. A little less spend.</span><b
        aria-hidden="true"
      >
        ↗
      </b>
    </a><a href="/food/drops" class="feature-drops">
      <Sparkles size={28} />
      <strong>Campus Drops</strong><span>Fresh batches worth a break.</span><b aria-hidden="true">
        ↗
      </b>
    </a><a href="/together" class="feature-together">
      <Users size={28} />
      <strong>Campus Together</strong><span>Your people. Separate bills.</span><b
        aria-hidden="true"
      >
        ↗
      </b>
    </a>
  </nav>
  {#if data.activeOrder}<a class="active-order-banner" href={`/orders/${data.activeOrder.id}`}>
      <div>
        <p class="eyebrow">YOUR CURRENT ORDER · {data.activeOrder.token}</p>
        <h2>
          {data.activeOrder.status === 'READY'
            ? 'Your food is ready to collect.'
            : data.activeOrder.status === 'HELD'
              ? 'Finish your simulated payment.'
              : 'Your next break is taking shape.'}
        </h2>
        <p>{data.activeOrder.status.toLowerCase()} · Collection {time(data.activeOrder.slot)}</p>
      </div>
      <strong>Track order →</strong>
    </a>{/if}
  {#if data.previousItems.length}<section class="home-shelf">
      <div class="section-heading">
        <h2>Another round of your favourites?</h2>
        <a class="text-link" href="/orders">Order history →</a>
      </div>
      <div class="food-grid">
        {#each data.previousItems as item (item!.id)}{#if item}<FoodCard {item} />{/if}{/each}
      </div>
    </section>{/if}
  <section class="rewards-banner">
    <div>
      <span class="eyebrow">PROPOSED CAMPUS REWARDS</span>
      <h2>Make every campus break count.</h2>
      <p>Explore demo credits, transparent benefits and your rewards history.</p>
    </div>
    <a class="secondary" href="/rewards">Student Rewards →</a>
  </section>
  {#if data.rewards?.balance > 0}<p class="rewards-balance-home">
      {data.rewards.balance} demo credits · {money(data.rewards.balance)} before redemption limits.
      <a href="/rewards">View your benefits →</a>
    </p>{/if}
  <section class="home-shelf">
    <div class="section-heading">
      <div>
        <p class="eyebrow">BIG ON THE BREAK. SMALL ON THE BILL.</p>
        <h2>A bite under ₹30.</h2>
      </div>
      <a class="text-link" href="/food/budget?budget=30">Build a meal →</a>
    </div>
    <div class="food-grid">
      {#each data.items
        .filter((i) => i.active && unitPrice(i) <= 3000 && i.stock > i.walk_in_stock)
        .slice(0, 4) as item (item.id)}<FoodCard {item} />{/each}
    </div>
  </section>
  <Catalogue items={data.items} user={data.user} />
  <section class="campus-banner">
    <div>
      <p class="eyebrow">A LITTLE CAMPUS CONTEXT</p>
      <h2>Familiar canteen. A fresh way to collect.</h2>
      <p>Explore the ANITS canteen concept, collection point and what we still need to validate.</p>
    </div>
    <a href="/campus" class="secondary">Meet your campus </a>
  </section>
</div>
