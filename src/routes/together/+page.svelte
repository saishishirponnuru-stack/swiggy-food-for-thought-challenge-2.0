<script lang="ts">
  import { time } from '#lib/domain/model.ts';
  let { data, form } = $props();
</script>

<section class="page narrow">
  <p class="eyebrow">CAMPUS TOGETHER</p>
  <h1>Your friends. Your break.</h1>
  <p class="muted">
    Pick a collection time, invite your people and order separately. Everyone keeps their own bill
    and pickup pass.
  </p>
  {#if form?.message}<p class="error" role="alert">{form.message}</p>{/if}
  <div class="checkout-grid">
    <form class="panel" method="POST" action="?/create">
      <span class="step-label">01 · MAKE A PLAN</span>
      <h2>Start a lunch plan</h2>
      <label class="field">
        Preferred collection · Asia/Kolkata<select
          name="slot"
          required
          disabled={!data.options.length}
        >
          {#each data.options as slot: string (slot)}<option value={slot}>
              {time(slot)}
            </option>{/each}
        </select>
      </label>{#if !data.options.length}<p class="notice">
          No collection is open in the next two hours. {#if data.operating?.next}Next operating
            window: {data.operating.next}.{/if} Invitations last one hour.
          <a href="/food/budget">Plan a meal for later</a>.
        </p>{/if}
      <p class="muted">
        Times follow the campus clock. Each person’s checkout still checks food and capacity.
      </p>
      <button class="primary full" disabled={!data.options.length}>
        Create private invitation
      </button>
    </form>
    <form class="panel" method="POST" action="?/join">
      <span class="step-label">02 · JOIN YOUR PEOPLE</span>
      <h2>Have an invitation?</h2>
      <label class="field">
        Private group code or link<input
          name="code"
          autocomplete="off"
          spellcheck="false"
          maxlength="2048"
          placeholder="Paste your code or private link"
          required
        />
      </label>
      <p class="muted">
        Paste exactly what your friend shared. Both codes and private invitation links work.
      </p>
      <button class="secondary full">Join friends</button>
    </form>
  </div>
  <aside class="notice">
    Joining doesn’t reserve food or guarantee a collection time. Only group counts and the preferred
    collection are shared.
  </aside>
</section>
