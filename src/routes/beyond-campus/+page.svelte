<script lang="ts">
  let { data } = $props();
</script>

<section class="page narrow">
  <p class="eyebrow">BEYOND CAMPUS · DISTINCT FROM CANTEEN PICKUP</p>
  <h1>A different kind of food discovery.</h1>
  <div class="panel">
    <h2>Authorized Swiggy MCP</h2>
    <span class="status-pill warn">ACCESS NOT CONNECTED</span>
    <p style="margin-top:20px">
      Live discovery requires approved OAuth redirect access and user consent through Swiggy’s
      hosted authorization page. No live tool calls have been made by this prototype.
    </p>
    <p class="muted">
      This experience does not place orders, modify a cart, book a table, or promise that external
      food fits a class break. College delivery policies need independent approval.
    </p>
    <a
      class="text-link"
      href="https://mcp.swiggy.com/builders/docs/operate/access/"
      target="_blank"
      rel="noreferrer"
    >
      Official access requirements
    </a>
  </div>
  <div class="panel">
    <p class="eyebrow">INDEPENDENT LOCAL FIXTURE</p>
    <h2>Try the read-only protocol.</h2>
    <p class="muted">
      This uses a schema-compatible local MCP server and the official TypeScript client. All results
      are fictional; they are never presented as live Swiggy data.
    </p>
    <form method="GET" class="actions">
      <input
        aria-label="Fixture restaurant search"
        name="query"
        value={data.query}
        placeholder="Try Andhra or food"
        maxlength="100"
        required
      /><button class="secondary">Search local fixture</button>
    </form>
    {#if data.providerError}<p class="error" role="alert">
        {data.providerError}
      </p>{/if}{#if data.fixture}<p class="notice" style="margin-top:20px">
        Provider: independent fixture · Fetched {new Date(
          data.fixture.fetchedAt,
        ).toLocaleTimeString('en-IN')}
      </p>
      {#each data.fixture.data.restaurants as restaurant (restaurant.id ?? restaurant.name)}<div
          class="panel"
        >
          <h3>{restaurant.name}</h3>
          <p>{restaurant.cuisines.join(' · ')} · {restaurant.availabilityStatus}</p>
          <small>{restaurant.areaName} · Fictional content</small>
        </div>{:else}<p>No matching fictional restaurants. Try “food”.</p>{/each}{/if}
  </div>
</section>
