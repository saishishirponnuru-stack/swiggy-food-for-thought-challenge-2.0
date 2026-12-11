<script lang="ts">
  import OpsNav from '#lib/components/OpsNav.svelte';
  import MenuEditor from '#lib/components/MenuEditor.svelte';
  import RewardCampaign from '#lib/components/RewardCampaign.svelte';
  import CapacitySnapshot from '#lib/components/CapacitySnapshot.svelte';
  import MenuImport from '#lib/components/MenuImport.svelte';
  import Tickets from '#lib/components/Tickets.svelte';
  import Live from '#lib/components/Live.svelte';
  import POS from '#lib/components/POS.svelte';
  import DropsManager from '#lib/components/DropsManager.svelte';
  import { money } from '#lib/domain/model.ts';
  import { act } from '#lib/client.ts';
  import { refreshAll } from '$app/navigation';
  let { data } = $props();
  let message = $state(''),
    failure = $state(false),
    busy = $state(false);
  const collected = $derived(data.businessOrders.filter((o) => o.status === 'COLLECTED'));
  const gov = $derived(
    data.businessOrders.filter((o) => o.payment === 'SUCCEEDED').reduce((s, o) => s + o.total, 0),
  );
  async function action(name: string, payload: Record<string, unknown>) {
    busy = true;
    failure = false;
    try {
      await act(name, payload);
      message = 'Saved to the local demo database.';
      await refreshAll();
    } catch (e) {
      failure = true;
      message = (e as Error).message;
    }
    busy = false;
  }
  function exportCSV() {
    const rows = [
      ['token', 'channel', 'status', 'payment', 'paise', 'created_at', 'slot'],
      ...data.businessOrders.map((o) => [
        o.token,
        o.channel,
        o.status,
        o.payment,
        o.total,
        o.created_at,
        o.slot,
      ]),
    ];
    const a = document.createElement('a');
    a.href = URL.createObjectURL(
      new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv' }),
    );
    a.download = 'private-demo-orders.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  }
</script>

<section class="ops-page">
  <div class="ops-heading">
    <div>
      <p class="eyebrow">CAMPUS PARTNER · FICTIONAL OPERATIONS</p>
      <h1>Campus Canteen</h1>
    </div>
    <Live />
  </div>
  <OpsNav section={data.section} />{#if message}<p
      class:error={failure}
      class:success={!failure}
      role="status"
    >
      {message}
    </p>{/if}
  {#if data.section === 'orders'}<div class="section-heading">
      <h2>Every order, in the right hands.</h2>
      <a class="secondary" href="/display">Open token board</a>
    </div>
    <Tickets orders={data.orders} jobs={data.jobs} clock={data.clock} canResolve />
  {:else if data.section === 'pos'}<POS items={data.items} />
  {:else if data.section === 'rewards'}<RewardCampaign campaigns={data.campaigns} />
  {:else if data.section === 'menu'}<h2>Menu and availability</h2>
    <MenuEditor items={data.items} />
    <p class="muted">
      Fictional prices in paise. Updates apply to new checkouts; existing order snapshots are
      preserved.
    </p>
    <div class="table-wrap">
      <table>
        <thead>
          <tr><th>Dish</th><th>Category</th><th>Price (paise)</th><th>Availability</th></tr>
        </thead><tbody>
          {#each data.items as item (item.id)}<tr>
              <td>{item.name}</td><td>{item.category}</td><td>
                <form
                  onsubmit={(e) => {
                    e.preventDefault();
                    const f = new FormData(e.currentTarget);
                    action('menu', {
                      item_id: item.id,
                      price: Number(f.get('price')),
                      active: item.active,
                    });
                  }}
                >
                  <input
                    type="number"
                    name="price"
                    aria-label={`Price for ${item.name}`}
                    value={item.price}
                    min="100"
                    max="100000"
                    step="1"
                    required
                  /><button disabled={busy}>Save</button>
                </form>
              </td><td>
                <button
                  disabled={busy}
                  onclick={() =>
                    action('menu', { item_id: item.id, price: item.price, active: !item.active })}
                >
                  {item.active ? 'Available · pause' : 'Paused · enable'}
                </button>
              </td>
            </tr>{/each}
        </tbody>
      </table>
    </div>
    <MenuImport />{:else if data.section === 'stock'}<h2>Stock with a paper trail.</h2>
    <p class="muted">
      Adjustments require a reason. Checkout holds already reduce available stock.
    </p>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Dish</th><th>Available</th><th>Adjustment</th></tr></thead><tbody>
          {#each data.items as item (item.id)}<tr>
              <td>{item.name}</td><td>{item.stock}</td><td>
                <form
                  class="actions"
                  style="margin:0"
                  onsubmit={(e) => {
                    e.preventDefault();
                    const f = new FormData(e.currentTarget);
                    action('stock', {
                      item_id: item.id,
                      delta: Number(f.get('delta')),
                      reason: f.get('reason'),
                    });
                  }}
                >
                  <input
                    type="number"
                    name="delta"
                    aria-label={`Stock change for ${item.name}`}
                    placeholder="+/− units"
                    min="-1000"
                    max="1000"
                    required
                  /><input
                    style="width:220px"
                    name="reason"
                    aria-label={`Reason for ${item.name}`}
                    placeholder="Adjustment reason"
                    minlength="5"
                    required
                  /><button disabled={busy}>Record</button>
                </form>
              </td>
            </tr>{/each}
        </tbody>
      </table>
    </div>
    <section class="panel">
      <h2>Latest 30 stock events</h2>
      <p class="muted">
        Actual fictional ledger entries, including checkout holds and releases. Business
        transactions retain their own immutable stock snapshot.
      </p>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Recorded</th><th>Food</th><th>Units</th><th>Reason</th></tr></thead><tbody>
            {#each data.ledger as event (event.id)}<tr>
                <td>
                  {new Date(event.created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
                </td><td>
                  {data.items.find((item) => item.id === event.item_id)?.name ??
                    'Other scoped fixture'}
                </td><td>{event.delta > 0 ? '+' : ''}{event.delta}</td><td>{event.reason}</td>
              </tr>{/each}
          </tbody>
        </table>
      </div>
    </section>
  {:else if data.section === 'capacity'}<h2>Room for every kind of customer.</h2>
    <CapacitySnapshot rows={data.capacity} />
    <p class="muted">
      Resources are fictional pilot assumptions. Pausing a station blocks new offers and flags
      affected commitments. Existing windows are never silently moved.
    </p>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Station</th><th>Parallel resources</th><th>Protected for walk-ins</th><th>
              Operation
            </th>
          </tr>
        </thead><tbody>
          {#each data.stations as station (station.id)}<tr>
              <td>{station.id}</td><td colspan="2">
                <form
                  class="actions"
                  style="margin:0"
                  onsubmit={(e) => {
                    e.preventDefault();
                    const f = new FormData(e.currentTarget);
                    action('station', {
                      station: station.id,
                      paused: station.paused,
                      parallel: Number(f.get('parallel')),
                      walk_in: Number(f.get('walk_in')),
                    });
                  }}
                >
                  <label>
                    Resources <input
                      style="width:70px"
                      type="number"
                      name="parallel"
                      min="1"
                      max="20"
                      value={station.parallel}
                      required
                    />
                  </label><label>
                    Walk-in <input
                      style="width:70px"
                      type="number"
                      name="walk_in"
                      min="0"
                      max="19"
                      value={station.walk_in}
                      required
                    />
                  </label><button disabled={busy}>Save</button>
                </form>
              </td><td>
                <button
                  disabled={busy}
                  onclick={() =>
                    action('station', { station: station.id, paused: !station.paused })}
                >
                  {station.paused ? 'Resume station' : 'Pause station'}
                </button>
              </td>
            </tr>{/each}
        </tbody>
      </table>
    </div>
    <aside class="notice" style="margin-top:24px">
      BreakSync reserves continuous minute intervals for preparation, then packing and handover.
      Digital admissions cannot consume the protected walk-in resource. Each reservation is
      rechecked and committed in one PostgreSQL transaction.
    </aside>
  {:else if data.section === 'drops'}<DropsManager
      items={data.items}
      batches={data.batches}
      orders={data.orders}
      clock={data.clock}
    />{:else if data.section === 'business'}<h2>From recorded orders. No invented sales.</h2>
    <div class="metric-row">
      <div class="panel"><strong>{collected.length}</strong><span>Collected demo orders</span></div>
      <div class="panel"><strong>{money(gov)}</strong><span>Recorded paid demo GOV</span></div>
      <div class="panel">
        <strong>{data.orders.filter((o) => o.delayed).length}</strong><span>
          Orders with delay flags
        </span>
      </div>
    </div>
    <p class="notice">
      All numbers come from this fictional local dataset (latest 200 orders). GOV is not revenue or
      profit. No settlement or measured queue waiting time is implied.
    </p>
    <div class="actions">
      <button class="secondary" onclick={exportCSV}>Export recorded orders CSV</button><a
        class="secondary"
        href="/twin"
      >
        Open Campus Twin
      </a><a class="secondary" href="/control/economics">Edit business assumptions</a>
    </div>
    <h2 style="margin-top:36px">Reported order issues</h2>
    {#each data.feedback as f (f.id)}<div class="panel">
        <p>{f.message}</p>
        <p class="status-pill">{f.resolved ? 'Resolved' : 'Open'}</p>
        {#if !f.resolved}<form
            onsubmit={(e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              void action('merchant_issue', { issue_id: f.id, reason: form.get('reason') });
            }}
          >
            <label class="field">
              Resolution note<input name="reason" minlength="5" maxlength="200" required />
            </label><button class="secondary" disabled={busy}>Resolve issue</button>
            <p class="muted">
              Records issue resolution. Any refund or prepared-food disposal must still use the
              authorized order action.
            </p>
          </form>{/if}
        <small>
          {new Date(f.created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
        </small>
      </div>{:else}<p class="muted">No issues have been recorded.</p>{/each}
  {:else if data.section === 'settings'}<h2>Set the canteen rhythm.</h2>
    <p class="muted">
      Seed hours reflect the official ANITS page. Working days and holiday dates below are editable
      model assumptions.
    </p>
    <form
      class="panel"
      onsubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        action('settings', {
          paused: f.get('paused') === 'on',
          open_minute: Number(f.get('open')),
          close_minute: Number(f.get('close')),
          working_days: String(f.get('days')).split(',').map(Number),
          max_ready_hold_minutes: Number(f.get('hold')),
          holidays: String(f.get('holidays'))
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        });
      }}
    >
      <div class="field">
        <label for="open">Open · minutes after midnight, Kolkata</label><input
          id="open"
          name="open"
          type="number"
          value={data.outlet.open_minute}
          min="0"
          max="1439"
          required
        />
      </div>
      <div class="field">
        <label for="close">Close · minutes after midnight, Kolkata</label><input
          id="close"
          name="close"
          type="number"
          value={data.outlet.close_minute}
          min="1"
          max="1440"
          required
        />
      </div>
      <div class="field">
        <label for="days">Working days (1=Mon … 7=Sun, comma separated)</label><input
          id="days"
          name="days"
          value={data.outlet.working_days.join(',')}
          required
          pattern="[1-7](,[1-7])*"
        />
      </div>
      <div class="field">
        <label for="holidays">Holidays · YYYY-MM-DD, comma separated</label><input
          id="holidays"
          name="holidays"
          value={data.outlet.holidays.join(',')}
        />
      </div>
      <label class="field">
        Merchant model: maximum ready-to-handover hold · minutes<input
          name="hold"
          type="number"
          min="1"
          max="60"
          value={data.outlet.max_ready_hold_minutes}
          required
        />
      </label>
      <p class="muted">
        Fictional configurable policy. Actual dish safety and freshness limits require merchant
        validation. Expired prepared orders need explicit disposition; they are never restocked
        automatically.
      </p>
      <label>
        <input name="paused" type="checkbox" checked={data.outlet.paused} /> Pause all new admissions
      </label><button class="primary full" style="margin-top:20px" disabled={busy}>
        Save operating settings
      </button>
    </form>{/if}
</section>
