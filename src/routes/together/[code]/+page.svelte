<script lang="ts">
  import { time } from '#lib/domain/model.ts';
  import { act } from '#lib/client.ts';
  import { refreshAll, goto } from '$app/navigation';
  import { onMount } from 'svelte';
  let { data } = $props();
  let message = $state('');
  onMount(() => {
    const interval = setInterval(() => {
      if (navigator.onLine) void refreshAll();
    }, 15000);
    return () => clearInterval(interval);
  });
  async function copy(mode: 'code' | 'link') {
    try {
      await navigator.clipboard.writeText(
        mode === 'code' ? data.code : location.origin + '/together/' + data.code,
      );
      message = mode === 'code' ? 'Invitation code copied' : 'Private link copied';
    } catch {
      message = 'Select and copy the invitation code below.';
    }
  }
  async function share() {
    const url = location.origin + '/together/' + data.code;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Join my campus break',
          text: 'Same break. Your own order.',
          url,
        });
      } catch {
        /* Cancelling the native share sheet is harmless. */
      }
    } else await copy('link');
  }
  async function manage(action: 'group_leave' | 'group_close') {
    try {
      await act(action, { code: data.code });
      await goto('/together');
    } catch (error) {
      message = (error as Error).message;
    }
  }
</script>

<section class="page narrow">
  <a class="text-link" href="/together">← Campus Together</a>
  <p class="eyebrow" style="margin-top:24px">YOUR PRIVATE LUNCH PLAN</p>
  <h1>Good company. Your own order.</h1>
  {#if data.group}<section class="panel invite-card">
      <h2>Preferred collection: {time(data.group.preferred_slot)}</h2>
      <p class="group-stats">
        <span>
          <strong>{data.group.members}</strong> joined ·
          <strong>{data.group.confirmed_members}</strong> members have confirmed an order
        </span>
      </p>
      <label class="field">
        Invitation code<input
          class="group-code"
          readonly
          value={data.code}
          aria-label="Invitation code"
        />
      </label>
      <div class="actions">
        <button class="secondary" onclick={() => copy('code')}>Copy invitation code</button><button
          class="secondary"
          onclick={() => copy('link')}
        >
          Copy private link
        </button><button class="secondary" onclick={share}>Share invitation</button>
      </div>
      <p class="muted" style="font-size:.8rem;margin-top:16px">
        Expires {time(data.group.expires_at)} · Keep the invitation within your group.
      </p>
      <div class="notice">
        Joining reserves no food or collection capacity. Choose a compatible window and complete
        your own checkout. Friends cannot see your order, bill or pickup pass.
      </div>
      {#if data.group.my_order}<p>
          Your order {data.group.my_order.token}: {data.group.my_order.status.toLowerCase()}
        </p>{/if}
      <div class="actions">
        <a class="primary" href={`/checkout?group=${data.code}`}>
          Check my cart & compatible slots
        </a><a class="secondary" href="/explore">Choose my food</a>
      </div>
      <div class="cart-tools">
        <button class="text-link" onclick={() => manage('group_leave')}>
          Leave group
        </button>{#if data.group.is_owner}<button
            class="text-link"
            onclick={() => manage('group_close')}
          >
            Close this invitation
          </button>{/if}<button class="text-link" onclick={() => refreshAll()}>
          Refresh group
        </button>
      </div>
    </section>{:else if data.invitationError}<div class="empty warm-empty">
      <h2>This invitation is unavailable.</h2>
      <p>{data.invitationError}</p>
      <a class="secondary" href="/together">Start or join another group</a>
    </div>{:else}<form method="POST" class="panel invite-card">
      <h2>You’re invited to a campus break.</h2>
      <p>Join to see the preferred time. You’ll order and pay separately.</p>
      <button class="primary">Join this group</button>
    </form>{/if}{#if message}<p role="status" class="notice">{message}</p>{/if}
</section>
