<script lang="ts">
  import { money, time, type Order } from '#lib/domain/model.ts';
  import { foodImage } from '#lib/domain/food.ts';
  import Live from '#lib/components/Live.svelte';
  let { data } = $props();
  const labels: Record<string, string> = {
    HELD: 'Awaiting payment',
    CONFIRMED: 'Confirmed',
    ACCEPTED: 'Accepted by kitchen',
    PREPARING: 'Preparing',
    READY: 'Ready for pickup',
    COLLECTED: 'Collected',
    CANCELLED: 'Cancelled',
    EXPIRED: 'Expired',
  };
  function active(o: Order) {
    return ['HELD', 'CONFIRMED', 'ACCEPTED', 'PREPARING', 'READY'].includes(o.status);
  }
  const date = (s: string) =>
    new Date(s).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      timeZone: 'Asia/Kolkata',
    });
</script>

<section class="page narrow">
  <div class="section-heading">
    <h1>Your orders.</h1>
    <Live />
  </div>
  {#each [true, false] as current (current)}{@const rows = data.orders.filter(
      (o) => active(o) === current,
    )}
    {#if rows.length}<h2>{current ? 'In progress' : 'Past orders'}</h2>{/if}
    {#each rows as o (o.id)}<article class="history">
        <img
          src={foodImage(data.images[o.items[0]?.item_id ?? ''] ?? 'masala-dosa')}
          width="72"
          height="72"
          alt=""
          loading="lazy"
        />
        <div>
          <small>Ordered {date(o.created_at)} · {o.token}</small>
          <h3>{o.items.map((i) => i.quantity + ' × ' + i.name).join(' · ')}</h3>
          <p>Collection {date(o.slot)}, {time(o.slot)} · <strong>{money(o.total)}</strong></p>
          <span
            class="pill"
            class:ready={['READY', 'COLLECTED'].includes(o.status)}
            class:held={o.status === 'HELD'}
          >
            {o.payment === 'REFUNDED' ? 'Refunded' : (labels[o.status] ?? o.status)}
          </span>
        </div>
        <a href={'/orders/' + o.id}>
          {o.status === 'HELD'
            ? 'Continue payment'
            : o.status === 'COLLECTED'
              ? 'View order & reorder'
              : 'View order'} →
        </a>{#if o.status === 'READY'}<a href={'/orders/' + o.id + '/pickup'}>Pickup pass →</a>{/if}
      </article>{/each}{/each}
  {#if !data.orders.length}<p>No orders yet. <a href="/explore">Explore the menu</a>.</p>{/if}
</section>

<style>
  .history {
    display: flex;
    align-items: center;
    gap: 1rem;
    flex-wrap: wrap;
    padding: 1rem 0;
    border-bottom: 1px solid #ddd;
  }
  .history img {
    object-fit: cover;
    border-radius: 0.75rem;
  }
  .history div {
    flex: 1;
    min-width: 12rem;
  }
  .history h3,
  .history p {
    margin: 0.35rem 0;
  }
  .pill {
    display: inline-block;
    background: #eef0f4;
    color: #374050;
    border-radius: 1rem;
    padding: 0.25rem 0.65rem;
    font-size: 0.8rem;
  }
  .ready {
    background: #e2f4e8;
    color: #126438;
  }
  .held {
    background: #fff0d5;
    color: #794309;
  }
</style>
