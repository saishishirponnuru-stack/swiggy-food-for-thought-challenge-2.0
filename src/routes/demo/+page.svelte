<script lang="ts">
  import { untrack } from 'svelte';
  import { act } from '#lib/client.ts';
  import { refreshAll } from '$app/navigation';
  let { data } = $props();
  let base = $state(untrack(() => (data.preset ?? '') + 'T10:00')),
    message = $state('');
  let scenario = $state('breakfast'),
    busy = $state(false),
    confirmation = $state(false);
  const recipes = [
    {
      id: 'breakfast',
      name: 'Normal breakfast',
      at: '10:00',
      path: '/explore',
      steps:
        'Student: choose plain dosa. Reserve, simulate payment, then work the kitchen and pickup terminals.',
    },
    {
      id: 'lunch',
      name: 'Peak lunch break',
      at: '12:00',
      path: '/food/quickpick?minutes=60&budget=1000',
      steps:
        'Use independent student and POS sessions to admit real orders for the same lunch interval. Compare further offers as resources fill.',
    },
    {
      id: 'collection',
      name: 'Busy collection window',
      at: '12:00',
      path: '/partner/pos',
      steps:
        'Create several actual walk-in orders, accept and prepare them, then compare the token board and pickup handovers.',
    },
    {
      id: 'budget',
      name: 'Low-budget student',
      at: '10:00',
      path: '/food/budget?budget=50',
      steps:
        'Choose a coherent meal below ₹50. Add the whole combination and inspect the synchronized cart.',
    },
    {
      id: 'together',
      name: 'Campus Together',
      at: '10:00',
      path: '/together',
      steps:
        'Student A creates an invitation. Student B pastes the copied code in a separate context. Each orders and pays separately.',
    },
    {
      id: 'drop',
      name: 'Active Campus Drop',
      at: '10:00',
      path: '/food/drops',
      steps:
        'Open Campus Drops in the student profile. Check the coffee campaign, reserve a portion in its real window and see the remaining quantity change.',
    },
    {
      id: 'rewards',
      name: 'Rewards redemption',
      at: '10:00',
      path: '/rewards',
      steps:
        'Student explicitly claims welcome credits once. Add food, apply the permitted benefit, pay, then cancel before preparation to verify restoration.',
    },
    {
      id: 'capacity',
      name: 'Walk-in and online capacity',
      at: '10:00',
      path: '/partner/pos',
      steps:
        'Create actual POS and student orders in separate contexts. Protected resources remain available to walk-ins when digital admission is full.',
    },
    {
      id: 'pickup',
      name: 'Preparation and pickup',
      at: '10:00',
      path: '/kitchen',
      steps:
        'Student pays. Kitchen accepts, starts at the reserved preparation time, completes every task and marks ready. Pickup checks the private code and confirms once.',
    },
    {
      id: 'twin',
      name: 'Campus Twin comparison',
      at: '10:00',
      path: '/twin',
      steps:
        'Open the worker-based simulation. Run identical demand and seed across all three models and inspect queue evolution and unserved demand.',
    },
  ];
  const recipe = $derived(recipes.find((r) => r.id === scenario)!);
  async function prepare() {
    busy = true;
    message = '';
    try {
      const r = await act('demo_scenario', {
        scenario,
        base: base + ':00+05:30',
        request_id: crypto.randomUUID(),
      });
      message = r.note;
      confirmation = false;
      await refreshAll();
    } catch (e) {
      message = (e as Error).message;
    }
    busy = false;
  }
  async function command(command: string) {
    busy = true;
    try {
      await act('demo_clock', { command });
      await refreshAll();
      message = 'Campus clock updated.';
    } catch (e) {
      message = (e as Error).message;
    } finally {
      busy = false;
    }
  }
  async function setClock(real = false) {
    try {
      await act('demo_clock', { base: real ? null : base + ':00+05:30' });
      message = 'Demo business clock updated. Authentication still uses real time.';
      await refreshAll();
    } catch (e) {
      message = (e as Error).message;
    }
  }
</script>

<section class="page narrow">
  <p class="eyebrow">RESTRICTED · DEDICATED LOCAL DEMO</p>
  <h1>A controllable campus day.</h1>
  <p class="notice">
    This controls the fictional database business clock for all demo sessions. Moving forward can
    expire checkout holds and pickup passes. No pilot data or real payments exist in this
    environment.
  </p>
  <div class="panel">
    <h2>Business time</h2>
    <p>{data.status.open ? 'Open for service' : 'Closed for service'}</p>
    <div class="actions">
      {#each [['Breakfast', '09:15'], ['Morning break', '10:30'], ['Lunch rush', '12:30'], ['Afternoon snacks', '15:00'], ['After hours', '20:11']] as [label, at] (at)}<button
          class="secondary"
          disabled={!data.preset}
          onclick={() => {
            base = data.preset + 'T' + at;
            void setClock();
          }}
        >
          {label}
        </button>{/each}
    </div>
    <div class="actions">
      <button
        class="secondary"
        disabled={busy}
        onclick={() => command(data.clock.frozen ? 'resume' : 'freeze')}
      >
        {data.clock.frozen ? 'Resume clock' : 'Freeze time'}
      </button>{#each ['5', '15', '30'] as minutes (minutes)}<button
          class="secondary"
          disabled={busy}
          onclick={() => command(minutes)}
        >
          +{minutes} min
        </button>{/each}
    </div>
    <p>
      {new Date(data.clock.now).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} · {data.clock
        .simulated
        ? data.clock.frozen
          ? 'Frozen for demonstration'
          : 'Simulated clock, advances in real time'
        : 'Real time'}
    </p>
    <label class="field">
      Asia/Kolkata date and time<input type="datetime-local" bind:value={base} />
    </label>
    <div class="actions">
      <button class="primary" onclick={() => setClock()}>Set demo business time</button><button
        class="secondary"
        onclick={() => setClock(true)}
      >
        Return to real time
      </button>
    </div>
    {#if message}<p class="notice" role="status" style="margin-top:20px">{message}</p>{/if}
  </div>
  <div class="actions">
    <a href="/partner/orders" class="secondary">Operations</a><a href="/twin" class="secondary">
      Campus Twin
    </a>
  </div>
  <section class="panel">
    <h2>Prepare a competition scenario</h2>
    <p>
      Uses four clearly labelled dishes with an audited stock top-up and the business time shown
      below. Existing orders remain. Preparation and handover still require actual authorized
      actions.
    </p>
    <label class="field">
      Scenario<select
        aria-label="Scenario"
        bind:value={scenario}
        onchange={(event) =>
          (base =
            (data.preset ?? '') +
            'T' +
            recipes.find((r) => r.id === event.currentTarget.value)!.at)}
      >
        {#each recipes as r (r.id)}<option value={r.id}>{r.name}</option>{/each}
      </select>
    </label>
    <p>{recipe.steps}</p>
    <p><strong>Clock to set: {base.replace('T', ' ')} · Asia/Kolkata</strong></p>
    <button class="primary" disabled={busy} onclick={() => (confirmation = true)}>
      Review scenario preparation
    </button>{#if confirmation}<div class="notice">
        <p>
          This changes the shared demo clock and can expire existing holds. Four scenario dishes
          receive stock only if below forty portions. {scenario === 'drop'
            ? 'The snack campaign is reused for this window.'
            : ''}
        </p>
        <div class="actions">
          <button class="primary" disabled={busy} onclick={prepare}>
            Confirm fictional scenario setup
          </button><button class="secondary" onclick={() => (confirmation = false)}>
            Cancel setup
          </button>
        </div>
      </div>{/if}
    <p><a class="text-link" href={recipe.path}>Open scenario destination →</a></p>
    <p class="muted">
      Student destinations require a separate student session. No identities or statuses are
      impersonated.
    </p>
  </section>
</section>
