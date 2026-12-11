<script lang="ts">
  let { data, form } = $props();
</script>

<svelte:head><title>Start your campus demo</title></svelte:head>
<section class="page">
  <div class="auth-layout">
    <div class="auth-art">
      <img
        src="/food/photos/masala-dosa.webp"
        alt="Illustrative masala dosa with chutney"
        width="960"
        height="960"
      />
      <h1>Your campus break starts here.</h1>
    </div>
    <div class="auth-form">
      <h2>Try the campus canteen</h2>
      <p>
        Browse the menu, build a meal and collect it from the kitchen. All orders and payments are
        fictional.
      </p>
      <form method="POST" action="?/student">
        <button class="primary" disabled={!data.enabled}>Start student demo</button>
      </form>
      {#if form?.message}<p role="alert">{form.message}</p>{/if}
      <p><a class="secondary" href="/explore">Explore as a visitor</a></p>
      <a class="text-link" href="/food/budget">Find a meal within budget →</a>
      <details>
        <summary>Guided end-to-end demonstration</summary>
        <ol>
          <li>Use the operator controller to choose a working break.</li>
          <li>
            In a separate profile start the student demo. Choose food, apply eligible credits and
            reserve a collection window.
          </li>
          <li>Open the ticket in Kitchen Live. Complete its tasks and mark it ready.</li>
          <li>Verify the private pass at pickup and confirm handover.</li>
        </ol>
      </details>
      <p>
        <a href={data.role === 'operator' ? '/demo' : '/login?next=/demo'}>
          Scenario selection · operator access
        </a>
      </p>
      <a href="/login?next=/partner/orders">Canteen operations · staff sign-in</a>
    </div>
  </div>
</section>
