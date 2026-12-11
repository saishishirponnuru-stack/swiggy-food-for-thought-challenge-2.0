<script lang="ts">
  import { act } from '#lib/client.ts';
  import { time, type Item, type Order } from '#lib/domain/model.ts';
  import { refreshAll } from '$app/navigation';
  let {
    items,
    batches,
    orders,
    clock,
  }: {
    items: Item[];
    batches: {
      id: string;
      title: string;
      quantity_cap: number;
      collection_start: string;
      collection_end: string;
      paused: boolean;
      cancelled_at?: string | null;
      release_at?: string | null;
    }[];
    orders: Order[];
    clock: { now: string };
  } = $props();
  let message = $state(''),
    busy = $state(false);
  const start = $derived(
    new Date(
      Math.ceil((new Date(clock.now).getTime() + 30 * 60000) / 300000) * 300000 + 330 * 60000,
    )
      .toISOString()
      .slice(0, 16),
  );
  const end = $derived(
    new Date(new Date(start + ':00+05:30').getTime() + 20 * 60000 + 330 * 60000)
      .toISOString()
      .slice(0, 16),
  );
  async function create(e: SubmitEvent) {
    e.preventDefault();
    busy = true;
    const f = new FormData(e.currentTarget as HTMLFormElement);
    try {
      await act('batch_create', {
        title: f.get('title'),
        item_id: f.get('item'),
        quantity_cap: Number(f.get('cap')),
        walk_in_stock: Number(f.get('protected')),
        collection_start: f.get('start') + ':00+05:30',
        collection_end: f.get('end') + ':00+05:30',
        release_at: f.get('release') ? f.get('release') + ':00+05:30' : null,
      });
      message = 'Fictional batch scheduled.';
      await refreshAll();
    } catch (e) {
      message = (e as Error).message;
    }
    busy = false;
  }
  async function pause(id: string, paused: boolean) {
    try {
      await act('batch_pause', { batch_id: id, paused });
      await refreshAll();
    } catch (e) {
      message = (e as Error).message;
    }
  }
  async function cancel(id: string) {
    const reason = window.prompt(
      'Reason for cancelling new admission. Existing orders remain and need individual resolution.',
    );
    if (!reason) return;
    try {
      await act('batch_cancel', { batch_id: id, reason });
      await refreshAll();
    } catch (e) {
      message = (e as Error).message;
    }
  }
</script>

<h2>A fresh batch, a feasible window.</h2>
<p class="muted">
  Schedule a fictional menu batch. Online reservations use the normal preparation scheduler; no
  batch efficiency is assumed.
</p>
<form class="panel" onsubmit={create}>
  <div class="field">
    <label for="title">Batch title</label><input
      name="title"
      id="title"
      minlength="3"
      maxlength="80"
      required
      placeholder="Afternoon samosa batch"
    />
  </div>
  <label class="field">
    Dish<select name="item">
      {#each items.filter((i) => i.active) as item (item.id)}<option value={item.id}>
          {item.name} · {item.stock} units in stock
        </option>{/each}
    </select>
  </label>
  <div class="checkout-grid">
    <label class="field">
      Online portion cap<input type="number" name="cap" min="1" max="500" value="10" required />
    </label><label class="field">
      Protected walk-in item stock<input
        type="number"
        name="protected"
        min="0"
        max="500"
        value="5"
        required
      />
    </label>
  </div>
  <div class="checkout-grid">
    <label class="field">
      Collection starts · Kolkata<input
        type="datetime-local"
        name="start"
        value={start}
        step="300"
        required
      />
    </label><label class="field">
      Collection ends · Kolkata<input
        type="datetime-local"
        name="end"
        value={end}
        step="300"
        required
      />
    </label>
  </div>
  <button class="primary" disabled={busy}>Schedule demo batch</button>
  <label class="field">
    Optional release time · Kolkata<input type="datetime-local" name="release" step="300" />
  </label>
</form>
{#if message}<p class="notice" role="status">{message}</p>{/if}
<div class="table-wrap">
  <table>
    <thead>
      <tr>
        <th>Batch</th><th>Window</th><th>Online cap</th><th>Confirmed portions</th><th>
          Admission
        </th>
      </tr>
    </thead><tbody>
      {#each batches as batch (batch.id)}<tr>
          <td>{batch.title}</td><td>
            {time(batch.collection_start)}–{time(batch.collection_end)}
          </td><td>{batch.quantity_cap}</td><td>
            {orders
              .filter(
                (o) =>
                  o.batch_id === batch.id &&
                  o.payment === 'SUCCEEDED' &&
                  !['CANCELLED', 'EXPIRED'].includes(o.status),
              )
              .reduce((s, o) => s + o.items.reduce((s, i) => s + i.quantity, 0), 0)}
          </td><td>
            <button disabled={!!batch.cancelled_at} onclick={() => pause(batch.id, !batch.paused)}>
              {batch.paused ? 'Resume' : 'Pause'}
            </button>
            <button disabled={!!batch.cancelled_at} onclick={() => cancel(batch.id)}>
              {batch.cancelled_at ? 'Cancelled' : 'Cancel new admission'}
            </button>
          </td>
        </tr>{:else}<tr><td colspan="5">No batches have been scheduled.</td></tr>{/each}
    </tbody>
  </table>
</div>
