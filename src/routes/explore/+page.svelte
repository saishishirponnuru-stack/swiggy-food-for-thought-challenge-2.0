<script lang="ts">
  import Catalogue from '#lib/components/Catalogue.svelte';
  let { data } = $props();
</script>

<div class="page">
  {#if data.favouritesMode}<p class="eyebrow">YOUR SAVED FAVOURITES</p>
    <h1>A little more your taste.</h1>{/if}<Catalogue items={data.items} user={data.user} compact />
</div>
