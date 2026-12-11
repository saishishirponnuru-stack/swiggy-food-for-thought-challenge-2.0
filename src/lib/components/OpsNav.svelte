<script lang="ts">
  let { section = 'orders' } = $props();
</script>

<nav class="tabs ops-nav" aria-label="Partner navigation">
  {#each ['orders', 'pos', 'menu', 'stock', 'capacity', 'drops', 'rewards', 'business', 'settings'] as name (name)}<a
      class:active={section === name}
      href={`/partner/${name}`}
    >
      {name === 'pos' ? 'Walk-in POS' : name.charAt(0).toUpperCase() + name.slice(1)}
    </a>{/each}<a href="/kitchen">Kitchen</a><a href="/pickup-terminal">Pickup</a>
</nav>
