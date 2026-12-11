<script lang="ts">
  import { money } from '#lib/domain/model.ts';
  import { act } from '#lib/client.ts';
  import { refreshAll } from '$app/navigation';
  let { data } = $props();
  let busy = $state(false),
    message = $state('');
  const rewards = $derived(data.rewards);
  async function claim() {
    busy = true;
    try {
      await act('rewards_claim', {});
      await refreshAll();
      message = 'Your Campus credits are ready to use.';
    } catch (error) {
      message = (error as Error).message;
    }
    busy = false;
  }
</script>

<section class="page narrow">
  <p class="eyebrow">STUDENT REWARDS · PROPOSED CAMPUS BENEFITS</p>
  <h1>A little more in every break.</h1>
  <p class="muted">
    Real ledger. Fictional credits. Campus Rewards is our competition proposal, separate from
    official Swiggy benefits.
  </p>
  <div class="checkout-grid">
    <section class="panel benefit-card">
      <span class="step-label">YOUR AVAILABLE CAMPUS CREDITS</span>
      <div class="reward-balance">
        {rewards.available ?? 0}<small style="font-size:1rem;letter-spacing:0"> credits</small>
      </div>
      <p>{money(rewards.available ?? 0)} simulated value · 100 credits = ₹1 in this demo</p>
      {#if rewards.reserved > 0}<p>
          {rewards.reserved} credits are held by an unfinished checkout.
        </p>{/if}{#if rewards.campaign && !rewards.claimed}<button
          class="primary"
          disabled={busy || !rewards.campaign.active}
          onclick={claim}
        >
          Claim up to {rewards.campaign.welcome} demo credits
        </button>{:else}<a class="primary" href="/food/budget">
          Find a meal within your budget →
        </a>{/if}{#if message}<p role="status" style="margin-top:14px">{message}</p>{/if}
    </section>
    <section class="panel">
      <h2>Simple, transparent benefits.</h2>
      {#if rewards.campaign}<ul class="policy-list">
          <li>
            Earn {rewards.campaign.earn_bps / 100}% of the simulated amount paid after your order is
            collected.
          </li>
          <li>
            Use up to {rewards.campaign.redeem_bps / 100}% of a bill, capped at {money(
              rewards.campaign.max_redeem,
            )}.
          </li>
          <li>Minimum food subtotal {money(rewards.campaign.min_order)}.</li>
          <li>
            Cancelled orders restore redeemed credits once. Unpaid holds release them on expiry.
          </li>
          <li>
            Credits are funded from a capped fictional campaign. No cash-out or real-world monetary
            value.
          </li>
        </ul>{:else}<p>No Campus campaign is configured right now.</p>{/if}
    </section>
  </div>
  <section class="panel">
    <h2>Your rewards history</h2>
    <ul class="ledger-list">
      {#each rewards.history as entry, index (entry.created_at + entry.kind + index)}<li>
          <div>
            <strong>
              {(
                {
                  WELCOME: 'Welcome credits',
                  HOLD: 'Checkout benefit held',
                  REDEEM: 'Benefit used',
                  RELEASE: 'Checkout hold released',
                  RESTORE: 'Cancellation credits restored',
                  EARN: 'Collected-order credits',
                } as Record<string, string>
              )[entry.kind]}
            </strong><small>
              {new Date(entry.created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
            </small>{#if entry.order_id}<a class="text-link" href={`/orders/${entry.order_id}`}>
                View your order
              </a>{/if}
          </div>
          <strong class:positive={entry.delta > 0}>
            {entry.delta > 0 ? '+' : ''}{entry.delta} credits{#if entry.reserved_delta !== 0}<small>
                Held {entry.reserved_delta > 0 ? '+' : ''}{entry.reserved_delta}
              </small>{/if}
          </strong>
        </li>{:else}<li>
          No rewards activity yet. Claim your demo welcome benefit to get started.
        </li>{/each}
    </ul>
  </section>
  <aside class="notice">
    <strong>Official Swiggy Student Rewards</strong>
    <p>
      Swiggy has previously offered verified student benefits. This prototype has no authorized
      Student Rewards integration or official benefit entitlement. <a
        class="text-link"
        href="https://blog.swiggy.com/swiggy-catalyst/sign-up-for-the-swiggy-student-rewards-program-with-your-college-id-card-now/"
        target="_blank"
        rel="noreferrer"
      >
        Read the official historical announcement
      </a>.
    </p>
  </aside>
</section>
