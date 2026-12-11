<script lang="ts">
  import { time, type Order } from '#lib/domain/model.ts';
  import type { Job } from '#lib/server/operations.ts';
  import { act } from '#lib/client.ts';
  import { refreshAll } from '$app/navigation';
  import { onMount } from 'svelte';
  let hydrated = $state(false);
  onMount(() => {
    hydrated = true;
  });
  let {
    orders,
    jobs,
    kitchen = false,
    canResolve = false,
    clock,
  }: {
    orders: Order[];
    jobs: Job[];
    kitchen?: boolean;
    canResolve?: boolean;
    clock?: { now: string };
  } = $props();
  let message = $state(''),
    busy = $state(''),
    station = $state('all');
  let filter = $state('all');
  const active = $derived(
    orders
      .filter(
        (o) =>
          ['CONFIRMED', 'ACCEPTED', 'PREPARING', 'READY'].includes(o.status) &&
          (filter === 'all' || (filter === 'delayed' && o.delayed) || o.status === filter) &&
          (station === 'all' || jobs.some((j) => j.order_id === o.id && j.station === station)),
      )
      .toSorted((a, b) => a.slot.localeCompare(b.slot)),
  );
  async function action(name: string, o: Order, payload: Record<string, unknown> = {}) {
    busy = o.id;
    message = '';
    try {
      await act(name, { order_id: o.id, ...payload });
      await refreshAll();
    } catch (e) {
      message = (e as Error).message;
    }
    busy = '';
  }
</script>

<div class="ticket-filters">
  <label class="field">
    Order state<select bind:value={filter}>
      <option value="all">All active orders</option><option value="CONFIRMED">
        Awaiting acceptance
      </option><option value="ACCEPTED">Accepted</option><option value="PREPARING">
        Preparing
      </option><option value="READY">Ready</option><option value="delayed">Delayed</option>
    </select>
  </label>
  {#if kitchen}<label class="field">
      Station<select bind:value={station}>
        <option value="all">
          All stations
        </option>{#each [...new Set(jobs.map((j) => j.station))] as s (s)}<option value={s}>
            {s}
          </option>{/each}
      </select>
    </label>{/if}<span>{active.length} active tickets · earliest collection first</span>
</div>
{#if message}<p role="alert" class="error">{message}</p>{/if}
<div class="tickets">
  {#each active as order (order.id)}<article class="ticket" class:late={order.delayed}>
      <header>
        <div>
          <span class="token">{order.token}</span>
          <p style="margin:4px 0 0">
            {order.channel === 'walkin' ? 'Walk-in' : 'Campus pickup'} · {time(order.slot)}
          </p>
          {#if clock}<small>
              {Math.ceil(
                (new Date(order.slot).getTime() - new Date(clock.now).getTime()) / 60000,
              ) >= 0
                ? 'Due in ' +
                  Math.ceil(
                    (new Date(order.slot).getTime() - new Date(clock.now).getTime()) / 60000,
                  ) +
                  ' min'
                : 'Past collection estimate'}
            </small>{/if}
        </div>
        <span class="status-pill">{order.status}</span>
      </header>
      <section>
        <ul>
          {#each order.items as item, index (item.key ?? item.name + index)}<li>
              <strong>{item.quantity} × {item.name}</strong>
              {#if item.option_names?.length}<small class="ticket-options">
                  {item.option_names.join(' · ')}
                </small>{/if}
            </li>{/each}
        </ul>
        {#if order.delayed}<p class="notice">
            Delay flagged · visible in order tracking
          </p>{/if}{#if order.status === 'PREPARING'}<p class="eyebrow">PREPARATION TASKS</p>
          {#each jobs.filter((j) => j.order_id === order.id) as job (job.id)}<button
              class="job-button"
              class:done={job.done}
              disabled={!hydrated || job.done || busy === order.id}
              onclick={() => action('job', order, { job_id: job.id })}
            >
              {job.done ? '✓' : '○'}
              {job.quantity} × {job.name}<small> · {job.station}</small>
            </button>{/each}{/if}{#if order.status !== 'READY'}<button
            class="primary"
            disabled={!hydrated ||
              busy === order.id ||
              (order.status === 'PREPARING' &&
                jobs.some((j) => j.order_id === order.id && !j.done))}
            onclick={() =>
              action('advance', order, {
                status:
                  order.status === 'CONFIRMED'
                    ? 'ACCEPTED'
                    : order.status === 'ACCEPTED'
                      ? 'PREPARING'
                      : 'READY',
              })}
          >
            {order.status === 'CONFIRMED'
              ? 'Accept order'
              : order.status === 'ACCEPTED'
                ? 'Start preparation'
                : 'Mark ready for pickup'}
          </button>{/if}{#if canResolve && ['PREPARING', 'READY'].includes(order.status)}<button
            class="secondary"
            disabled={!hydrated || busy === order.id}
            onclick={() =>
              action('dispose', order, {
                reason:
                  'Merchant-attested demo prepared food disposal; simulated refund, no restock',
              })}
          >
            Discard & simulate refund · no restock
          </button>{/if}<button
          class="secondary"
          disabled={!hydrated || busy === order.id}
          onclick={() => action('delay', order)}
        >
          {order.delayed ? 'Clear delay flag' : 'Flag a delay'}
        </button>
      </section>
    </article>{:else}<div class="empty" style="grid-column:1/-1">
      <h2>The kitchen has a moment.</h2>
      <p>Confirmed orders will appear here as students complete demo checkout.</p>
    </div>{/each}
</div>
