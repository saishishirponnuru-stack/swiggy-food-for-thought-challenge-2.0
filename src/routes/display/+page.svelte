<script lang="ts">
  import Live from '#lib/components/Live.svelte';
  import { onMount } from 'svelte';
  let { data } = $props();
  let now = $state(0),
    received = $state(0);
  $effect(() => {
    const snapshot = data.fetched;
    if (snapshot && typeof performance !== 'undefined') received = performance.now();
  });
  onMount(() => {
    now = performance.now();
    received = now;
    const timer = setInterval(() => (now = performance.now()), 1000);
    return () => clearInterval(timer);
  });
  const stale = $derived(now - received > 30000);
</script>

<section class="ops-page">
  <div class="display-board">
    <div class="section-heading">
      <div>
        <p class="eyebrow" style="color:#c5eba8">CAMPUS CANTEEN · {data.pickupCounter}</p>
        <h1>Ready for a good break.</h1>
      </div>
      <Live />
    </div>
    {#if stale}<h2>Updates paused.</h2>
      <p>Please check your order with the counter team.</p>{:else}<div class="token-board">
        {#each data.tokens.filter((t) => t.status === 'READY') as token (token.token)}<article>
            <strong>{token.token}</strong><span>Ready · {token.counter}</span>
          </article>{:else}<h2>Ready tokens will appear here.</h2>{/each}
      </div>
      <h2 style="margin-top:40px">In the kitchen</h2>
      <div class="token-board">
        {#each data.tokens.filter((t) => t.status === 'PREPARING') as token (token.token)}<article
            style="border-color:#5e896a;background:#203127"
          >
            <strong>{token.token}</strong><span>Preparing</span>
          </article>{/each}
      </div>{/if}
  </div>
</section>
