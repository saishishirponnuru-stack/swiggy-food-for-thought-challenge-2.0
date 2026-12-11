<script lang="ts">
  import { act } from '#lib/client.ts';
  import { refreshAll } from '$app/navigation';
  import { untrack } from 'svelte';
  type Overview = {
    campus: { breaks: { label: string; start: number; end: number }[] };
    vendors: {
      id: string;
      name: string;
      counter_name: string;
      open_minute: number;
      close_minute: number;
      working_days: number[];
      holidays: string[];
    }[];
    stations: { vendor_id: string; id: string; parallel: number; walk_in: number }[];
    roles: { role: string; members: number }[];
    members: { user_id: string; role: string; vendor_id: string | null }[];
    rewards: {
      id: string;
      title: string;
      active: boolean;
      issued: number;
      funding_limit: number;
    }[];
    issues: { id: string; token: string; message: string; resolved: boolean; created_at: string }[];
  };
  let { overview }: { overview: Overview } = $props();
  const first = untrack(
    () =>
      overview.vendors.find((v) => v.id === '10000000-0000-4000-8000-000000000001') ??
      overview.vendors[0],
  );
  let vendorId = $state(first.id),
    counter = $state(first.counter_name),
    open = $state(first.open_minute),
    close = $state(first.close_minute),
    days = $state(first.working_days.join(',')),
    holidays = $state(first.holidays.join(',')),
    breaks = $state(untrack(() => structuredClone(overview.campus.breaks))),
    reason = $state(''),
    message = $state(''),
    busy = $state(false);
  let review = $state<{ action: string; payload: Record<string, unknown> } | null>(null);
  async function save(action: string, payload: Record<string, unknown>) {
    review = { action, payload: { vendor_id: vendorId, ...payload, reason } };
  }
  async function commit() {
    if (!review) return;
    busy = true;
    message = '';
    try {
      await act(review.action, review.payload);
      review = null;
      await refreshAll();
      message = 'Saved and recorded in the campus audit log.';
    } catch (e) {
      message = (e as Error).message;
    }
    busy = false;
  }
  function choose(event: Event) {
    const v = overview.vendors.find(
      (v) => v.id === (event.currentTarget as HTMLSelectElement).value,
    )!;
    counter = v.counter_name;
    open = v.open_minute;
    close = v.close_minute;
    days = v.working_days.join(',');
    holidays = v.holidays.join(',');
  }
</script>

{#if review}<div class="notice" role="alert">
    <h2>Confirm campus change</h2>
    <p>
      This updates the shared fictional campus configuration. Existing commitments are checked
      before saving.
    </p>
    <p>Reason: {String(review.payload.reason)}</p>
    <div class="actions">
      <button class="primary" disabled={busy} onclick={commit}>
        Confirm audited change
      </button><button class="secondary" onclick={() => (review = null)}>
        Keep current configuration
      </button>
    </div>
  </div>{/if}
<div class="panel">
  <h2>Campus configuration</h2>
  <p class="muted">
    Illustrative schedule and counter details. Server checks protect existing commitments. Every
    change records your reason.
  </p>
  <form
    onsubmit={(e) => {
      e.preventDefault();
      void save('campus_settings', {
        counter_name: counter,
        open_minute: open,
        close_minute: close,
        working_days: days.split(',').map(Number),
        holidays: holidays
          .split(',')
          .map((x) => x.trim())
          .filter(Boolean),
        breaks,
      });
    }}
  >
    <label class="field">
      Outlet<select bind:value={vendorId} onchange={choose}>
        {#each overview.vendors as v (v.id)}<option value={v.id}>{v.name}</option>{/each}
      </select>
    </label>
    <div class="form-grid">
      <label class="field">
        Pickup counter<input bind:value={counter} required maxlength="40" />
      </label><label class="field">
        Opening · minutes after midnight<input
          type="number"
          min="0"
          max="1439"
          bind:value={open}
          required
        />
      </label><label class="field">
        Closing · minutes after midnight<input
          type="number"
          min="1"
          max="1440"
          bind:value={close}
          required
        />
      </label><label class="field">
        Working ISO weekdays · comma separated<input
          bind:value={days}
          pattern="[1-7](,[1-7])*"
          required
        />
      </label><label class="field">
        Holiday dates · YYYY-MM-DD, comma separated<input bind:value={holidays} />
      </label>
    </div>
    <h3>Illustrative break windows</h3>
    {#each breaks as b, index (index)}<div class="option-editor">
        <label class="field">
          Break name<input bind:value={b.label} required maxlength="50" />
        </label><label class="field">
          Start minute<input type="number" min="0" max="1439" bind:value={b.start} required />
        </label><label class="field">
          End minute<input type="number" min="1" max="1440" bind:value={b.end} required />
        </label><button
          type="button"
          class="secondary"
          onclick={() => (breaks = breaks.filter((_, j) => j !== index))}
        >
          Remove break
        </button>
      </div>{/each}<button
      type="button"
      class="secondary"
      disabled={breaks.length >= 10}
      onclick={() => (breaks = [...breaks, { label: 'New break', start: 660, end: 680 }])}
    >
      Add break
    </button><label class="field">
      Reason for configuration change<input
        bind:value={reason}
        minlength="5"
        maxlength="200"
        required
      />
    </label><button class="primary" disabled={busy || reason.trim().length < 5}>
      Save campus schedule
    </button>
  </form>
</div>
<div class="panel">
  <h2>Station capacity</h2>
  <p>
    Existing active allocations cannot be removed. A protected walk-in resource stays outside
    digital admission.
  </p>
  {#each overview.stations.filter((s) => s.vendor_id === vendorId) as station (station.id)}<form
      class="option-editor"
      onsubmit={(e) => {
        e.preventDefault();
        void save('campus_capacity', {
          station: station.id,
          parallel: station.parallel,
          walk_in: station.walk_in,
        });
      }}
    >
      <strong>{station.id}</strong><label class="field">
        Total resources<input
          type="number"
          min="1"
          max="20"
          bind:value={station.parallel}
          required
        />
      </label><label class="field">
        Protected walk-in<input
          type="number"
          min="0"
          max={station.parallel - 1}
          bind:value={station.walk_in}
          required
        />
      </label><button class="secondary" disabled={busy || reason.trim().length < 5}>
        Save {station.id} capacity
      </button>
    </form>{/each}
  <p class="muted">Uses the reason above.</p>
</div>
<div class="panel">
  <h2>Membership overview</h2>
  <div class="metric-row">
    {#each overview.roles as role (role.role)}<div>
        <strong>{role.members}</strong><span>{role.role}</span>
      </div>{/each}
  </div>
  <p class="muted">
    Fictional member references. Administrator and demo-operator grants remain protected
    provisioning operations.
  </p>
  <div class="table-wrap">
    <table>
      <thead>
        <tr><th>Member reference</th><th>Authorized role</th><th>Change</th></tr>
      </thead><tbody>
        {#each overview.members.filter((member) => !['admin', 'operator'].includes(member.role)) as member (member.user_id)}<tr>
            <td>{member.user_id.slice(0, 8)}…</td><td>
              <select
                aria-label={`Role for member ${member.user_id.slice(0, 8)}`}
                bind:value={member.role}
              >
                {#each ['student', 'manager', 'kitchen', 'pickup', 'display'] as role (role)}<option>
                    {role}
                  </option>{/each}
              </select>
            </td><td>
              <button
                class="secondary"
                disabled={busy || reason.trim().length < 5}
                onclick={() =>
                  save('campus_role', {
                    user_id: member.user_id,
                    role: member.role,
                    vendor_id: vendorId,
                  })}
              >
                Review role change
              </button>
            </td>
          </tr>{/each}
      </tbody>
    </table>
  </div>
  <p class="muted">
    Uses the reason above and the selected campus outlet. Existing accounts and order history are
    retained.
  </p>
</div>
<div class="panel">
  <h2>Campus issues</h2>
  {#each overview.issues as issue (issue.id)}<article class="notification">
      <strong>Order {issue.token} · {issue.resolved ? 'Resolved' : 'Open'}</strong>
      <p>{issue.message}</p>
      {#if !issue.resolved}<button
          class="secondary"
          disabled={busy || reason.trim().length < 5}
          onclick={() => save('issue_resolve', { issue_id: issue.id })}
        >
          Resolve issue
        </button>{/if}
    </article>{:else}<p>No issues recorded.</p>{/each}
</div>
<section class="panel">
  <h2>Rewards funding oversight</h2>
  {#each overview.rewards as campaign (campaign.id)}<h3>{campaign.title}</h3>
    <p>
      {campaign.active ? 'Active' : 'Paused'} · {campaign.issued} credits issued from a {campaign.funding_limit}-credit
      fictional fund.
    </p>{/each}
  <p class="muted">
    Managers control campaign terms in the partner workbench. Student balances and spending
    histories are not exposed here.
  </p>
</section>
{#if message}<p class="notice" role="status">{message}</p>{/if}
