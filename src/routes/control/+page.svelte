<script lang="ts">
  import { money } from '#lib/domain/model.ts';
  import CampusControls from '#lib/components/CampusControls.svelte';
  import CapacitySnapshot from '#lib/components/CapacitySnapshot.svelte';
  let { data } = $props();
</script>

<section class="ops-page">
  <p class="eyebrow">CAMPUS CONTROL · AGGREGATE DEMO DATA</p>
  <h1>A view of the campus rhythm.</h1>
  <div class="metric-row">
    <div class="panel">
      <strong>{data.aggregate.orders}</strong><span>Recorded demo orders</span>
    </div>
    <div class="panel">
      <strong>{data.aggregate.completed}</strong><span>Collected orders</span>
    </div>
    <div class="panel">
      <strong>{money(data.aggregate.gov)}</strong><span>Paid demo GOV · not revenue</span>
    </div>
  </div>
  <div class="panel">
    <h2>Issues recorded: {data.aggregate.issues}</h2>
    <p>
      This view exposes campus aggregates. Student spending histories and payment details are
      restricted to their owners and authorized outlet operations.
    </p>
    <p class="notice">
      All data belongs to the fictional local environment. No actual campus throughput, queue
      reduction or waste savings have been measured.
    </p>
  </div>
  <div class="actions">
    <a class="secondary" href="/campus">Campus context</a><a
      class="secondary"
      href="/control/economics"
    >
      Business assumptions
    </a><a class="secondary" href="/twin">Explore the process twin</a>
  </div>
  <CapacitySnapshot rows={data.capacity} /><CampusControls overview={data.overview} />
</section>
