<script lang="ts">
  import { economics, example, type Economics } from '#lib/domain/economics.ts';
  import { money } from '#lib/domain/model.ts';
  let input = $state<Economics>({ ...example });
  const result = $derived(economics(input));
  const fields: { key: keyof Economics; label: string; step: number; min: number; max: number }[] =
    [
      { key: 'rewardsRate', label: 'Rewards funding / GOV · 0–1', step: 0.005, min: 0, max: 0.3 },
      {
        key: 'platformRewardShare',
        label: 'Platform share of rewards cost · 0–1',
        step: 0.1,
        min: 0,
        max: 1,
      },
      {
        key: 'merchantMargin',
        label: 'Merchant contribution margin before commission · 0–1',
        step: 0.01,
        min: 0,
        max: 1,
      },
      {
        key: 'ordersPerDay',
        label: 'Total campus orders / working day',
        step: 10,
        min: 0,
        max: 10000,
      },
      { key: 'aovPaise', label: 'Average order value · paise', step: 100, min: 100, max: 100000 },
      { key: 'workingDays', label: 'Working days / active month', step: 1, min: 1, max: 31 },
      {
        key: 'monthsPerYear',
        label: 'Active months / year (seasonality)',
        step: 1,
        min: 1,
        max: 12,
      },
      { key: 'capture', label: 'Digital capture share · 0–1', step: 0.05, min: 0, max: 1 },
      {
        key: 'incrementalShare',
        label: 'Genuinely incremental share · 0–1',
        step: 0.01,
        min: 0,
        max: 1,
      },
      { key: 'commission', label: 'Commission rate · 0–1', step: 0.005, min: 0, max: 0.3 },
      {
        key: 'subscriptionPaise',
        label: 'Monthly subscription revenue · paise',
        step: 10000,
        min: 0,
        max: 10000000,
      },
      { key: 'paymentRate', label: 'Payment cost rate · 0–1', step: 0.005, min: 0, max: 0.1 },
      {
        key: 'supportPaisePerOrder',
        label: 'Support cost / digital order · paise',
        step: 10,
        min: 0,
        max: 10000,
      },
      {
        key: 'fixedPaise',
        label: 'Monthly campus fixed cost · paise',
        step: 10000,
        min: 0,
        max: 10000000,
      },
      {
        key: 'onboardingPaise',
        label: 'Campus onboarding cost · paise',
        step: 10000,
        min: 0,
        max: 10000000,
      },
      {
        key: 'amortizationMonths',
        label: 'Onboarding amortization · active months',
        step: 1,
        min: 1,
        max: 60,
      },
    ];
  const valid = $derived(
    fields.every(
      (f) =>
        typeof input[f.key] === 'number' &&
        Number.isFinite(input[f.key]) &&
        input[f.key]! >= f.min &&
        input[f.key]! <= f.max,
    ),
  );
</script>

<section class="ops-page">
  <p class="eyebrow">BUSINESS ASSUMPTIONS · SCENARIOS ONLY</p>
  <h1>Does the break add up?</h1>
  <p class="notice">
    GOV ≠ revenue ≠ profit. All inputs are illustrative, editable and unvalidated. Student markup is
    zero. Subsidized pricing does not establish a merchant margin. No national TAM or lifetime value
    is inferred.
  </p>
  <div class="checkout-grid">
    <div class="panel">
      <h2>Make the assumptions explicit.</h2>
      <div class="actions">
        <button
          class="secondary"
          onclick={() => (input = { ...example, capture: 0.3, ordersPerDay: 150 })}
        >
          Conservative
        </button><button class="secondary" onclick={() => (input = { ...example })}>
          Base
        </button><button
          class="secondary"
          onclick={() =>
            (input = { ...example, capture: 0.8, ordersPerDay: 650, supportPaisePerOrder: 50 })}
        >
          Optimistic
        </button>
      </div>
      {#each fields as field (field.key)}<label class="field">
          {field.label}<input
            type="number"
            bind:value={input[field.key]}
            min={field.min}
            max={field.max}
            step={field.step}
          />
        </label>{/each}<button class="secondary" onclick={() => (input = { ...example })}>
        Reset illustrative assumptions
      </button>
    </div>
    <aside>
      {#if valid}
        <div class="panel">
          <h2>Per active month</h2>
          {#each [{ name: 'Digital GOV', value: result.gov }, { name: 'GOV attributed to incremental orders (assumption)', value: result.incrementalGov }, { name: 'Commission revenue', value: result.commission }, { name: 'Total platform gross revenue', value: result.revenue }, { name: 'Payment costs', value: result.payment }, { name: 'Support costs', value: result.support }, { name: 'Campus fixed cost', value: input.fixedPaise }, { name: 'Amortized onboarding cost', value: result.onboarding }, { name: 'Platform contribution before other overheads', value: result.contribution }, { name: 'Annual contribution over active months', value: result.annualContribution }] as metric (metric.name)}<div
              class="bill-row"
            >
              <span>{metric.name}</span><strong>{money(metric.value)}</strong>
            </div>{/each}
          <hr />
          <p>
            <strong>Break-even daily campus orders:</strong>
            {result.breakEvenDaily === null
              ? 'No break-even at these unit economics'
              : Math.ceil(result.breakEvenDaily)}
          </p>
        </div>
        <aside class="notice">
          <strong>Merchant and student impact</strong>
          <p>
            Rewards funding: {money(result.rewards)}. Platform funds {money(
              result.platformRewards,
            )}; merchant funds {money(result.merchantRewards)}. This cost is deducted once from each
            party, never counted as new revenue.
          </p>
          <p>
            Merchant receipts after commission and rewards: {money(result.merchantReceipts)}.
            Merchant contribution using your stated margin: {money(result.merchantContribution)} before
            merchant fixed costs.
          </p>
          <p>
            Monthly merchant commission burden: {money(result.merchantCommission)}. Compare this
            with actual voluntary margin bands, displaced walk-in demand and incremental
            contribution before proposing a fee.
          </p>
          <p>
            Test downside capture and fewer active months. The default example deliberately reveals
            a loss with its assumed support and campus costs; it is not a promise of profitability.
          </p>
        </aside>
      {:else}<p class="notice">
          Enter a valid value for every assumption to calculate results.
        </p>{/if}
    </aside>
  </div>
  {#if valid}<div class="panel">
      <h2>Capture sensitivity</h2>
      <p>Same total campus demand, different digital adoption. All other inputs stay fixed.</p>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Capture</th><th>Digital GOV</th><th>Platform contribution</th><th>
                Merchant contribution
              </th>
            </tr>
          </thead><tbody>
            {#each [0.2, 0.4, 0.6, 0.8, 1] as capture (capture)}{@const r = economics({
                ...input,
                capture,
              })}<tr>
                <td>{Math.round(capture * 100)}%</td><td>{money(r.gov)}</td><td>
                  {money(r.contribution)}
                </td><td>{money(r.merchantContribution)}</td>
              </tr>{/each}
          </tbody>
        </table>
      </div>
    </div>
  {/if}
</section>
