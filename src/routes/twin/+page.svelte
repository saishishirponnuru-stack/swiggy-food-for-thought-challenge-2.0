<script lang="ts">
  import { defaults, type Inputs, type Result } from '#lib/simulation/engine.ts';
  import { onMount } from 'svelte';
  let input = $state<Inputs>({ ...defaults }),
    results = $state<Result[]>([]),
    batches = $state<Result[][]>([]),
    runs = $state(1),
    busy = $state(false),
    time = $state(-600),
    playing = $state(false),
    scenario = $state(2),
    speed = $state(1),
    worker: Worker;
  let computedInput = $state<Inputs>({ ...defaults }),
    message = $state('');
  const names = [
    'Traditional walk-in',
    'Digital · no admission control',
    'BreakSync · protected walk-in resource',
  ];
  const result = $derived(results[scenario]);
  const colors = ['#687788', '#e19619', '#178341'];
  const chartEnd = $derived(
    results.length
      ? Math.max(
          computedInput.breakMinutes * 60,
          ...results.flatMap((r) => r.events.map((e) => e.at)),
        )
      : 1800,
  );
  const peak = $derived(Math.max(1, ...results.map((r) => r.peakQueue)));
  function points(r: Result) {
    return (r.queueSamples ?? [])
      .map(
        (p) =>
          `${40 + ((p.at + computedInput.leadMinutes * 60) / (chartEnd + computedInput.leadMinutes * 60)) * 700},${210 - (p.count / peak) * 170}`,
      )
      .join(' ');
  }
  function preset(kind: string) {
    input = {
      ...defaults,
      ...(kind === 'quiet'
        ? { students: 40, preorderShare: 0.25 }
        : kind === 'rush'
          ? { students: 200, breakMinutes: 20, stock: 220 }
          : kind === 'constraint'
            ? { stations: 1, stock: 65 }
            : {}),
    };
    run();
  }
  const maxTime = $derived(
    result ? Math.max(computedInput.breakMinutes * 60, ...result.events.map((e) => e.at)) : 1800,
  );
  const fields: { key: keyof Inputs; label: string; min: number; max: number; step: number }[] = [
    { key: 'students', label: 'Student demand', min: 0, max: 500, step: 10 },
    { key: 'breakMinutes', label: 'Break length · min', min: 5, max: 120, step: 5 },
    { key: 'preorderShare', label: 'Preorder share', min: 0, max: 1, step: 0.05 },
    { key: 'stations', label: 'Kitchen resources', min: 0, max: 20, step: 1 },
    { key: 'prepSeconds', label: 'Preparation · sec', min: 1, max: 600, step: 10 },
    { key: 'billingSeconds', label: 'Billing · sec', min: 0, max: 180, step: 5 },
    { key: 'handoverSeconds', label: 'Handover · sec', min: 1, max: 120, step: 1 },
    { key: 'stock', label: 'Available portions', min: 0, max: 1000, step: 10 },
    { key: 'patienceMinutes', label: 'Patience · min', min: 1, max: 60, step: 1 },
    { key: 'leadMinutes', label: 'Preorder lead · min', min: 0, max: 30, step: 1 },
    { key: 'cancelShare', label: 'Preorder cancellation share', min: 0, max: 0.5, step: 0.01 },
    { key: 'noShowShare', label: 'Preorder no-show share', min: 0, max: 0.5, step: 0.01 },
    { key: 'seed', label: 'Random seed', min: 1, max: 99999, step: 1 },
  ];
  function run() {
    if (
      !fields.every(
        (f) => Number.isFinite(input[f.key]) && input[f.key] >= f.min && input[f.key] <= f.max,
      ) ||
      !Number.isInteger(runs) ||
      runs < 1 ||
      runs > 100
    ) {
      message = 'Check every assumption is within its stated range.';
      return;
    }
    message = '';
    busy = true;
    playing = false;
    worker.postMessage({ input: $state.snapshot(input), runs });
  }
  onMount(() => {
    worker = new Worker(new URL('../../lib/simulation/worker.ts', import.meta.url), {
      type: 'module',
    });
    worker.onmessage = (e) => {
      computedInput = e.data.input;
      results = e.data.results;
      batches = e.data.batches;
      time = -computedInput.leadMinutes * 60;
      busy = false;
    };
    worker.onerror = () => {
      busy = false;
      message = 'The comparison could not run. Check the inputs and try again.';
    };
    run();
    const timer = setInterval(() => {
      if (playing) {
        time = Math.min(maxTime, time + 10 * speed);
        if (time >= maxTime) playing = false;
      }
    }, 100);
    return () => {
      worker.terminate();
      clearInterval(timer);
    };
  });
  function count(stage: string) {
    if (!result) return 0;
    const state: Record<number, string> = {};
    for (const e of result.events) if (e.at <= time) state[e.id] = e.stage;
    return Object.values(state).filter((s) => s === stage).length;
  }
  function exportResults() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify({ assumptions: computedInput, batches }, null, 2)], {
        type: 'application/json',
      }),
    );
    a.download = 'private-campus-twin-scenarios.json';
    a.click();
    URL.revokeObjectURL(a.href);
  }
</script>

<section class="ops-page">
  <p class="eyebrow">CAMPUS TWIN · SIMULATED, NOT OBSERVED</p>
  <h1>What happens when the bell rings?</h1>
  <p class="muted">
    Explore the tradeoffs of the same demand, stock and resources across three operating models. No
    simulation can change live orders.
  </p>
  <div class="checkout-grid">
    <div>
      <div class="panel">
        <div class="section-heading">
          <h2>The campus, in motion.</h2>
          <span>{(time / 60).toFixed(1)} min from break start</span>
        </div>
        <label class="field">
          Show scenario<select bind:value={scenario}>
            {#each names as name, j (name)}<option value={j}>{name}</option>{/each}
          </select>
        </label><svg
          viewBox="0 0 780 350"
          role="img"
          aria-label="Simulated flow from arrivals through billing, kitchen and pickup to completed orders"
          style="width:100%;background:#f7f7f8;border-radius:12px"
        >
          <path
            d="M100 130H680M400 130v150"
            fill="none"
            stroke="#c8cdc7"
            stroke-width="4"
          />{#each [{ x: 95, y: 130, name: 'Arrivals', stage: 'arrived' }, { x: 270, y: 130, name: 'Billing', stage: 'billing' }, { x: 445, y: 130, name: 'Kitchen', stage: 'kitchen' }, { x: 620, y: 130, name: 'Ready', stage: 'ready' }, { x: 445, y: 280, name: 'Collected', stage: 'collected' }] as node (node.stage)}<g>
              <rect
                x={node.x - 65}
                y={node.y - 50}
                width="130"
                height="94"
                rx="12"
                fill={node.stage === 'collected' ? '#e1f0df' : '#fff'}
                stroke={node.stage === 'kitchen' ? '#c83f00' : '#ddd'}
                stroke-width="2"
              /><text
                x={node.x}
                y={node.y - 8}
                text-anchor="middle"
                fill="#202020"
                font-size="28"
                font-weight="800"
              >
                {count(node.stage)}
              </text><text
                x={node.x}
                y={node.y + 23}
                text-anchor="middle"
                font-size="16"
                fill="#555"
              >
                {node.name}
              </text>
            </g>{/each}
        </svg><input
          style="width:100%;margin-top:20px"
          aria-label="Simulation timeline"
          type="range"
          min={-computedInput.leadMinutes * 60}
          max={maxTime}
          bind:value={time}
        />
        <div class="actions">
          <label class="field">
            Playback speed<select bind:value={speed}>
              {#each [0.5, 1, 2, 5] as s (s)}<option value={s}>{s}×</option>{/each}
            </select>
          </label>
          <button class="primary" disabled={!results.length} onclick={() => (playing = !playing)}>
            {playing ? 'Pause' : 'Play'}
          </button><button
            class="secondary"
            onclick={() => {
              playing = false;
              time = Math.min(maxTime, time + 30);
            }}
          >
            Step 30 seconds
          </button><button
            class="secondary"
            onclick={() => {
              playing = false;
              time = -computedInput.leadMinutes * 60;
            }}
          >
            Reset timeline
          </button><button class="secondary" disabled={!results.length} onclick={exportResults}>
            Export assumptions & results
          </button>
        </div>
        <p class="muted" style="font-size:.8rem;margin-top:20px">
          Snapshot counts describe the latest event state for each job. Rejected, cancelled, no-show
          and abandoned jobs are accounted for in the comparison below.
        </p>
      </div>
      <aside class="notice">
        <strong>Shared demand, explicit assumptions.</strong>
        <p>
          All models receive identical seeded arrivals, workload, patience and cancellation draws.
          Digital models can prepare during the same stated advance lead. BreakSync protects one
          kitchen resource for walk-ins when at least two exist, and admits online demand using the
          current workload estimate and a five-minute pickup tolerance. Later arrivals can change
          actual adherence. Rejection is counted; an improved wait among served students does not
          imply more demand served.
        </p>
        <p>
          Queue values are modelled. Food workload is a single-stage simplification; packing is
          included in preparation. This simulator is separate from the finer live commerce
          scheduler.
        </p>
      </aside>
    </div>
    <aside class="panel">
      <h2>Change the assumptions.</h2>
      <div class="actions">
        <button class="secondary" onclick={() => preset('quiet')}>Quiet breakfast</button><button
          class="secondary"
          onclick={() => preset('rush')}
        >
          Lunch rush
        </button><button class="secondary" onclick={() => preset('constraint')}>
          One station
        </button><button class="secondary" onclick={() => preset('base')}>Base comparison</button>
      </div>
      {#each fields as field (field.key)}<label class="field">
          {field.label}<input
            type="number"
            min={field.min}
            max={field.max}
            step={field.step}
            bind:value={input[field.key]}
          />
        </label>{/each}<label class="field">
        Runs · consecutive seeds<input type="number" min="1" max="100" bind:value={runs} />
      </label><button disabled={busy} class="primary full" onclick={run}>
        {busy ? 'Simulating…' : 'Run comparison'}
      </button>
    </aside>
  </div>
  <section class="panel twin-chart">
    <h2>Queue evolution from actual model events</h2>
    <p class="muted">
      Arrived students awaiting food or collection, including preparation in progress; excludes
      billing and active handover. The same definition is used for the peak metric.
    </p>
    <div class="chart-legend">
      {#each names as name, index (name)}<span>
          <i style={`background:${colors[index]}`}></i>{name}
        </span>{/each}
    </div>
    <svg
      viewBox="0 0 780 260"
      role="img"
      aria-label="Three computed queue trajectories over the simulated break"
    >
      <path
        d="M40 30V210H740"
        stroke="#b8bfc2"
        fill="none"
      />{#each results as r, index (r.scenario)}<polyline
          points={points(r)}
          fill="none"
          stroke={colors[index]}
          stroke-width="3"
        />{/each}<text x="40" y="245" font-size="13">−{computedInput.leadMinutes} min</text><text
        x="650"
        y="245"
        font-size="13"
      >
        {(chartEnd / 60).toFixed(1)} min
      </text><text x="8" y="42" font-size="13">{peak}</text><text x="20" y="215" font-size="13">
        0
      </text>
    </svg>
    <h3>In-person waiting distribution · collected students</h3>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Wait</th>{#each names as name (name)}<th>{name}</th>{/each}
          </tr>
        </thead><tbody>
          {#each [{ label: 'Under 5 min', min: 0, max: 5 }, { label: '5–10 min', min: 5, max: 10 }, { label: '10–20 min', min: 10, max: 20 }, { label: '20+ min', min: 20, max: Infinity }] as bin (bin.label)}<tr>
              <td>{bin.label}</td>{#each results as r (r.scenario)}<td>
                  <span
                    class="distribution-bar"
                    style={`--share:${(r.waits.filter((w) => w >= bin.min && w < bin.max).length / Math.max(1, r.fulfilled)) * 100}%`}
                  >
                    {r.waits.filter((w) => w >= bin.min && w < bin.max).length}
                  </span>
                </td>{/each}
            </tr>{/each}
        </tbody>
      </table>
    </div>
    <p class="muted">
      Rejected, abandoned and no-show demand remains visible below. A shorter wait for those served
      is not proof of higher total service.
    </p>
  </section>
  {#if message}<p role="alert" class="error">
      {message}
    </p>{/if}{#if JSON.stringify(input) !== JSON.stringify(computedInput)}<p class="notice">
      Results show the last computed assumptions. Run comparison to apply your edits.
    </p>{/if}
  <h2>Three ways to handle the same rush.</h2>
  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th>Computed metric</th>{#each names as name (name)}<th>{name}</th>{/each}
        </tr>
      </thead><tbody>
        {#each [{ key: 'fulfilled', label: 'Collected orders' }, { key: 'rejected', label: 'Unserved / admission rejected' }, { key: 'abandoned', label: 'Abandoned' }, { key: 'cancelled', label: 'Cancelled preorders' }, { key: 'noShow', label: 'No-show portions prepared' }, { key: 'stockouts', label: 'Rejected for stock' }, { key: 'carryover', label: 'Collected after break' }, { key: 'meanWait', label: 'Mean in-person wait · min' }, { key: 'p50', label: 'P50 in-person wait · min' }, { key: 'p90', label: 'P90 in-person wait · min' }, { key: 'walkinP90', label: 'Walk-in P90 · min' }, { key: 'orderToHandover', label: 'Mean order-to-handover · min' }, { key: 'preBreakWork', label: 'Pre-break kitchen work · min' }, { key: 'peakQueue', label: 'Peak modelled queue' }, { key: 'slotAdherence', label: 'Slot adherence · fraction of collected preorders' }, { key: 'utilization', label: 'Kitchen utilization · fraction' }] as metric (metric.key)}<tr>
            <td>{metric.label}</td>{#each results as r (r.scenario)}<td>
                {['slotAdherence', 'utilization'].includes(metric.key)
                  ? (Number(r[metric.key as keyof Result]) * 100).toFixed(1) + '%'
                  : Number(r[metric.key as keyof Result]).toFixed(
                      [
                        'meanWait',
                        'p50',
                        'p90',
                        'walkinP90',
                        'orderToHandover',
                        'preBreakWork',
                      ].includes(metric.key)
                        ? 1
                        : 0,
                    )}
              </td>{/each}
          </tr>{/each}
      </tbody>
    </table>
  </div>
  {#if batches.length > 1}<p class="notice">
      {batches.length} seeds computed. Full per-seed outcomes are included in the export; the table shows
      seed {computedInput.seed}.
    </p>{/if}
</section>
