<script lang="ts">
  import AccountPreferences from '#lib/components/AccountPreferences.svelte';
  import Notifications from '#lib/components/Notifications.svelte';
  let { data } = $props();
</script>

<section class="page narrow">
  <p class="eyebrow">YOUR CAMPUS</p>
  <h1>A little more you.</h1>
  {#if data.user}<div class="panel">
      <h2>{data.user.email}</h2>
      <p>ANITS fictional campus model · {data.role} membership</p>
      <p class="muted">
        Institutional verification is simulated. No affiliation or endorsement is implied.
      </p>
      <div class="actions">
        {#if data.role === 'student'}<a class="secondary" href="/rewards">Student Rewards</a>{/if}
        <a class="primary" href="/orders">
          Your orders
        </a>{#if ['manager', 'kitchen', 'pickup', 'admin', 'operator', 'display'].includes(data.role ?? '')}<a
            class="secondary"
            href={data.role === 'kitchen'
              ? '/kitchen'
              : data.role === 'pickup'
                ? '/pickup-terminal'
                : data.role === 'display'
                  ? '/display'
                  : data.role === 'admin'
                    ? '/control'
                    : '/partner/orders'}
          >
            Open your workbench
          </a>{/if}
        <form method="POST" action="?/logout"><button class="secondary">Sign out</button></form>
      </div>
    </div>
    {#if data.role === 'student'}<div class="actions" style="margin-bottom:24px">
        <a class="secondary" href="/explore?saved=1">Saved favourites</a><a
          class="secondary"
          href="/together"
        >
          Campus Together
        </a>
      </div>
      <AccountPreferences preferences={data.preferences} /><Notifications
        notifications={data.notifications}
      />{/if}{#if data.role === 'operator'}<a class="secondary" href="/demo">
        Private demo clock
      </a>{/if}{:else}<div class="empty">
      <h2>Make the most of your break.</h2>
      <p>Sign in to order from the fictional campus menu and keep your pickup passes together.</p>
      <a class="primary" href="/login">Sign in to campus</a>
    </div>{/if}
</section>
