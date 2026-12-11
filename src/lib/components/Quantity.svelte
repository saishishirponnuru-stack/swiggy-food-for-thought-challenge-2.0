<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import type { Item } from '#lib/domain/model.ts';
  import { useCart } from '#lib/cart.svelte.ts';
  let { item, options }: { item: Item; options?: string[] } = $props();
  const cart = useCart();
  let mounted = $state(false);
  onMount(() => (mounted = true));
  const count = $derived(cart.quantity(item, options));
  async function change(delta: number) {
    if (!cart.state.user) {
      await goto('/login');
      return;
    }
    const chosen =
      options ??
      (delta < 0 ? cart.state.lines.find((l) => l.item_id === item.id)?.options : undefined);
    await cart.change(item, delta, chosen);
  }
</script>

{#if count > 0}<div class="stepper commerce-stepper" aria-label={`${item.name} quantity`}>
    <button aria-label={`Remove one ${item.name}`} disabled={!mounted} onclick={() => change(-1)}>
      −
    </button><output aria-live="polite" aria-label={`${item.name} quantity`}>{count}</output><button
      aria-label={`Add one ${item.name}`}
      disabled={!mounted || count >= 10}
      onclick={() => change(1)}
    >
      +
    </button>
  </div>{:else}<button
    class="add"
    aria-label={`Add ${item.name}`}
    disabled={!mounted || !item.active || item.stock - (item.walk_in_stock ?? 0) <= 0}
    onclick={() => change(1)}
  >
    ADD <span aria-hidden="true">+</span>
  </button>{/if}
