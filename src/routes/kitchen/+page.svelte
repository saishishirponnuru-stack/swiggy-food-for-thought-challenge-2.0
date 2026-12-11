<script lang="ts">
  import Tickets from '#lib/components/Tickets.svelte';
  import Live from '#lib/components/Live.svelte';
  let { data } = $props();
</script>

<section class="ops-page">
  <div class="ops-heading">
    <div>
      <p class="eyebrow">KITCHEN LIVE · CAMPUS CANTEEN</p>
      <h1>Good food. In good time.</h1>
    </div>
    <Live />
  </div>
  <p class="muted">
    Complete each preparation task before marking the order ready. Collection times are estimates
    until the kitchen confirms readiness.
  </p>
  <Tickets orders={data.orders} jobs={data.jobs} clock={data.clock} kitchen />
</section>
