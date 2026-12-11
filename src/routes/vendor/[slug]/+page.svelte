<script lang="ts">
  import Catalogue from '#lib/components/Catalogue.svelte';
  import FoodDetail from '#lib/components/FoodDetail.svelte';
  let { data } = $props();
</script>

<div class="page">
  <section class="vendor-title">
    <p class="eyebrow">FICTIONAL OUTLET · ANITS MODEL</p>
    <h1>Campus Canteen</h1>
    <p>Andhra favourites, breakfast and everyday breaks.</p>
    <p class="muted">
      {data.pickupCounter} · 9:00 am–5:30 pm on configured working days · Self pickup
    </p>
  </section>
  {#if data.selected}<FoodDetail
      item={data.selected}
      favourite={data.favourite}
      user={data.user}
    />{/if}<Catalogue items={data.items} user={data.user} compact />
</div>
