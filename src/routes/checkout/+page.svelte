<script lang="ts">
  import { money, time } from '#lib/domain/model.ts';
  import { act, ActionError } from '#lib/client.ts';
  import { useCart } from '#lib/cart.svelte.ts';
  import { goto, refreshAll } from '$app/navigation';
  import { onMount, onDestroy } from 'svelte';
  let { data } = $props();
  const cart = useCart();
  let awaitingCart = false;
  $effect(() => {
    if (cart.state.pending > 0) awaitingCart = true;
    else if (awaitingCart) {
      awaitingCart = false;
      void refreshAll();
    }
  });
  let selected = $state(''),
    error = $state(''),
    busy = $state(false),
    accept = $state(false),
    useRewards = $state(false);
  const changed = $derived(data.cart.some((l) => l.price !== l.currentPrice));
  const subtotal = $derived(data.cart.reduce((s, l) => s + l.currentPrice * l.quantity, 0));
  const rewardCap = $derived(
    data.rewards.campaign?.active &&
      subtotal >= data.rewards.campaign.min_order &&
      new Date(data.serverTime) >= new Date(data.rewards.campaign.starts_at) &&
      new Date(data.serverTime) < new Date(data.rewards.campaign.ends_at)
      ? Math.max(
          0,
          Math.min(
            data.rewards.available ?? 0,
            data.rewards.campaign.max_redeem,
            Math.floor((subtotal * data.rewards.campaign.redeem_bps) / 10000),
          ),
        )
      : 0,
  );
  const total = $derived(subtotal - (useRewards ? rewardCap : 0));
  type Pending = {
    action: string;
    payload: Record<string, unknown>;
    order_id?: string;
    created: number;
  };
  let pending = $state<Pending | null>(null);
  let disposed = false;
  onDestroy(() => {
    disposed = true;
  });
  const storageKey = $derived('campus-checkout:' + data.user!.id);
  function persist() {
    try {
      if (pending) sessionStorage.setItem(storageKey, JSON.stringify(pending));
      else sessionStorage.removeItem(storageKey);
    } catch {
      /* Optional recovery storage never authorizes a checkout. */
    }
  }
  onMount(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null');
      if (
        saved &&
        typeof saved.action === 'string' &&
        saved.payload &&
        Date.now() - saved.created < 86400000
      )
        pending = saved;
      else sessionStorage.removeItem(storageKey);
    } catch {
      /* Discard malformed local recovery data. */
    }
  });
  async function reserve() {
    busy = true;
    error = '';
    if (!pending) {
      pending = {
        action: data.group ? 'group_order' : 'reserve',
        created: Date.now(),
        payload: {
          code: data.group?.code,
          idempotency: crypto.randomUUID(),
          slot: selected || data.slots[0],
          reward_points: useRewards ? rewardCap : 0,
          lines: data.cart.map((l) => ({
            item_id: l.item_id,
            price: l.currentPrice,
            options: l.options ?? [],
            quantity: l.quantity,
          })),
        },
      };
      persist();
    }
    try {
      if (!pending.order_id) {
        const result = await act(pending.action, pending.payload);
        if (disposed) return;
        pending.order_id = result.id;
        persist();
      }
      const id = pending.order_id;
      await goto('/orders/' + id);
      pending = null;
      persist();
    } catch (e) {
      if (disposed) return;
      if (e instanceof ActionError && e.status < 500) {
        pending = null;
        persist();
        error = e.message;
        try {
          await refreshAll();
        } catch {
          /* Keep the last confirmed snapshot. */
        }
      } else
        error =
          'The response was interrupted. Retry this same reservation or check My orders before starting another checkout.';
    } finally {
      busy = false;
    }
  }
</script>

<section class="page">
  <p class="eyebrow">YOUR BREAK, YOUR WINDOW</p>
  <h1>Choose your collection.</h1>
  <div class="checkout-grid">
    <div>
      <section class="panel">
        <h2>Collect from {data.pickupCounter}</h2>
        {#if data.group}<p class="notice">
            Together window · {time(data.group.preferred_slot)}. Only currently feasible compatible
            slots are shown. Each member pays separately.
          </p>{/if}
        <p>Campus Canteen · ANITS fictional model</p>
        <p class="muted">
          Choose one of the currently feasible pickup windows. BreakSync includes preparation,
          packing and counter capacity, with an allocation protected for walk-ins.
        </p>
        <div class="slot-grid">
          {#each data.slots as slot (slot)}<button
              class:selected={(selected || data.slots[0]) === slot}
              aria-pressed={(selected || data.slots[0]) === slot}
              disabled={busy || pending !== null}
              onclick={() => (selected = slot)}
            >
              {new Intl.DateTimeFormat('en-IN', {
                timeZone: 'Asia/Kolkata',
                day: 'numeric',
                month: 'short',
              }).format(new Date(slot))}<br /><strong>{time(slot)}</strong>
            </button>{/each}
        </div>
        {#if !data.slots.length}<div class="notice">
            No feasible window is currently available within the next 24 hours. The outlet may be
            closed, paused, sold out or at capacity. <a href="/cart">Review your cart</a>
          </div>{/if}
      </section>
      <aside class="notice">
        <strong>A window, not a countdown.</strong>
        <p>
          We’ll tell you when your order is actually ready. A delayed station can affect
          preparation. You can cancel before preparation starts; confirmed demo payments are
          refunded in the simulation.
        </p>
      </aside>
    </div>
    <aside class="panel">
      <h2>Review your order</h2>
      {#each data.cart as line (line.key ?? line.item_id)}<div class="bill-row">
          <span>
            {line.quantity} × {line.item!.name}<small class="cart-options" style="display:block">
              {line.option_names?.join(' · ')}
            </small>
          </span><strong>
            {money(line.quantity * line.currentPrice)}
          </strong>
        </div>{/each}

      {#if rewardCap > 0}<label class="reward-choice">
          <input type="checkbox" bind:checked={useRewards} disabled={busy || pending !== null} />Use {rewardCap}
          Campus credits · {money(rewardCap)} simulated benefit
        </label>{:else}<a class="text-link" href="/rewards">Explore your Campus Rewards →</a>{/if}
      <div class="bill-row"><span>Food subtotal</span><span>{money(subtotal)}</span></div>
      {#if useRewards && rewardCap > 0}<div class="bill-row positive">
          <span>Campus benefit</span><span>−{money(rewardCap)}</span>
        </div>{/if}
      <div class="bill-row"><span>Campus pickup</span><span>Free</span></div>
      <div class="bill-row bill-total">
        <span>To pay · simulated</span><span>{money(total)}</span>
      </div>
      {#if changed}<label class="notice">
          <input type="checkbox" bind:checked={accept} /> Prices changed since you added an item. I accept
          the current prices shown above.
        </label>{/if}{#if error}<p class="error" role="alert">{error}</p>{/if}<button
        class="primary full"
        disabled={busy ||
          cart.state.pending > 0 ||
          (!pending && (!data.slots.length || (changed && !accept)))}
        onclick={reserve}
      >
        {busy
          ? 'Checking stock & capacity…'
          : pending?.order_id
            ? 'Open reserved order'
            : pending
              ? 'Retry same reservation'
              : 'Reserve for demo payment'}
      </button>
      {#if cart.state.pending > 0}<p class="notice">
          Waiting for your cart updates to be confirmed. The bill will refresh before you reserve.
        </p>{/if}
      {#if pending}<p class="notice">
          A reservation response is pending. Retrying uses the same request, food and benefit.<a
            class="text-link"
            href="/orders"
          >
            Check My orders →
          </a>
        </p>{/if}
      <p class="muted" style="font-size:.78rem;margin-top:16px">
        A short server-timed hold protects this order while you simulate payment. No real money is
        involved.
      </p>
    </aside>
  </div>
</section>

<style>
  .reward-choice {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    margin: 1rem 0;
    padding: 1rem;
    background: #fff5e9;
    border-radius: 0.75rem;
  }
  .reward-choice input {
    width: 1.2rem;
    height: 1.2rem;
    min-height: 0;
    flex: none;
    margin: 0;
  }
</style>
