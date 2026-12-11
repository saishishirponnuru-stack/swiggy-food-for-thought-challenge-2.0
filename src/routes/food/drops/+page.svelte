<script lang="ts">
  import { money, time } from '#lib/domain/model.ts';
  import { foodImage } from '#lib/domain/food.ts';
  import { act } from '#lib/client.ts';
  import { goto, refreshAll } from '$app/navigation';
  import Live from '#lib/components/Live.svelte';
  let { data } = $props();
  let busy = $state(''),
    message = $state('');
  function status(drop: (typeof data.drops)[number]) {
    return drop.cancelled_at
      ? 'Cancelled'
      : new Date(drop.collection_end) <= new Date(data.clock.now)
        ? 'Ended'
        : drop.paused
          ? 'Paused'
          : drop.remaining <= 0
            ? 'Sold out'
            : drop.release_at && new Date(drop.release_at) > new Date(data.clock.now)
              ? 'Coming soon'
              : drop.slots.length
                ? 'Available now'
                : 'No compatible window';
  }
  async function reserve(drop: (typeof data.drops)[number]) {
    busy = drop.id;
    message = '';
    try {
      const o = await act('drop_order', {
        batch_id: drop.id,
        price: drop.item.price,
        slot: drop.slots[0],
        idempotency: crypto.randomUUID(),
      });
      await goto(`/orders/${o.id}`);
    } catch (e) {
      message = (e as Error).message;
      await refreshAll();
    }
    busy = '';
  }
  async function remind(drop: (typeof data.drops)[number]) {
    busy = drop.id;
    try {
      await act('drop_remind', { batch_id: drop.id, enabled: !drop.reminder });
      await refreshAll();
    } catch (e) {
      message = (e as Error).message;
    }
    busy = '';
  }
</script>

<section class="page">
  <p class="eyebrow">CAMPUS DROPS · SMALL BATCHES</p>
  <div class="section-heading">
    <h1>Fresh from the kitchen.<br />Worth a little planning.</h1>
    <Live />
  </div>
  <p class="muted">
    Scheduled fictional batches, real remaining portions. Each collection still passes stock and
    kitchen admission checks.
  </p>
  <p class="notice">
    One portion per checkout. Payments are simulated. Cancel before preparation for a full simulated
    refund. Walk-in allocation stays protected.
  </p>
  <a class="text-link" href={data.past ? '/food/drops' : '/food/drops?view=past'}>
    {data.past ? 'Current campaigns' : 'Past campaigns'} →
  </a>
  {#if data.past}<h2>Past campaigns</h2>{/if}
  {#if message}<p role="alert" class="error">{message}</p>{/if}
  <div class="food-grid">
    {#each data.drops as drop (drop.id)}<article class="drop-card panel">
        <img
          src={foodImage(drop.item.image)}
          width="480"
          height="360"
          alt={drop.item.name}
          loading="lazy"
        />
        <div class="section-heading">
          <span class="status-pill">{status(drop)}</span><strong>{money(drop.item.price)}</strong>
        </div>
        <h2>
          {drop.title === 'Demo · fresh snack batch' ? 'Fresh afternoon snack batch' : drop.title}
        </h2>
        <p>{drop.item.name.replace(/^Demo · /, '')}</p>
        <p>
          Collect {new Date(drop.collection_start).toLocaleDateString('en-IN', {
            timeZone: 'Asia/Kolkata',
            day: 'numeric',
            month: 'short',
          })} · {time(drop.collection_start)}–{time(drop.collection_end)}
        </p>
        <p>
          <strong>{drop.remaining} portions left</strong><small>
            · {drop.confirmed_portions} reserved of {drop.quantity_cap}
          </small>
        </p>
        {#if drop.release_at && status(drop) === 'Coming soon'}<p>
            Opens {time(drop.release_at)}
          </p>{/if}{#if status(drop) === 'Available now'}<button
            class="primary full"
            disabled={busy === drop.id}
            onclick={() => reserve(drop)}
          >
            Reserve one portion
          </button>{/if}{#if !['Ended', 'Cancelled', 'Sold out'].includes(status(drop))}<button
            class="secondary full"
            disabled={busy === drop.id}
            onclick={() => remind(drop)}
          >
            {drop.reminder ? 'Remove reminder' : 'Remind me in the app'}
          </button>{/if}
      </article>{:else}<div class="empty">
        <h2>The next drop is still in the kitchen.</h2>
        <p>There are no recent merchant batches.</p>
        <a class="secondary" href="/explore">Explore the everyday menu</a>
      </div>{/each}
  </div>
</section>
