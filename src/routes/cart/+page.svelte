<script lang="ts">
  import { money } from '#lib/domain/model.ts';
  import { foodImage } from '#lib/domain/food.ts';
  import { useCart } from '#lib/cart.svelte.ts';
  import Quantity from '#lib/components/Quantity.svelte';
  let { data } = $props();
  const cart = useCart();
  const total = $derived(
    cart.state.lines.reduce((sum, line) => sum + line.quantity * line.price, 0),
  );
  let confirming = $state(false);
</script>

<section class="page">
  <a href="/explore" class="text-link">← Add more food</a>
  <div class="section-heading" style="margin-top:20px">
    <div>
      <p class="eyebrow">CAMPUS CANTEEN · SELF PICKUP</p>
      <h1>Your cart.</h1>
    </div>
    {#if cart.state.lines.length}<button class="text-link" onclick={() => (confirming = true)}>
        Clear cart
      </button>{/if}
  </div>
  {#if confirming}<div class="notice" role="alert">
      <strong>Remove all food from your cart?</strong>
      <div class="actions">
        <button
          class="secondary"
          onclick={() => {
            cart.clear();
            confirming = false;
          }}
        >
          Yes, clear cart
        </button><button class="secondary" onclick={() => (confirming = false)}>
          Keep my food
        </button>
      </div>
    </div>{/if}
  {#if cart.state.lines.length}<div class="checkout-grid">
      <div>
        <section class="panel">
          <h2>Good food, ready to plan.</h2>
          <p class="muted">{data.pickupCounter} · Pick a collection window at checkout</p>
          {#each cart.state.lines as line (line.key ?? line.item_id)}{@const item = data.items.find(
              (item) => item.id === line.item_id,
            )}{#if item}<div class="cart-line">
                <img src={foodImage(item.image)} alt={item.name} width="76" height="68" />
                <div class="line-copy">
                  <h3>{item.name}</h3>
                  <p class="cart-options">{line.option_names?.join(' · ') || 'Standard portion'}</p>
                  <p>{money(line.price)} each</p>
                  {#if !item.active || item.stock <= item.walk_in_stock}<span class="error">
                      Currently unavailable. Remove this item before checkout.
                    </span>{/if}
                </div>
                <Quantity {item} options={line.options ?? []} /><strong>
                  {money(line.price * line.quantity)}
                </strong>
              </div>{/if}{/each}<a class="text-link" href="/food/budget">
            Find a drink or something on the side →
          </a>
        </section>
        <aside class="notice">
          <strong>Your cart doesn’t reserve food.</strong>
          <p>
            At checkout, BreakSync checks stock, preparation, packing and collection together. We’ll
            tell you when your order is actually ready.
          </p>
        </aside>
      </div>
      <aside class="panel cart-summary">
        <h2>Bill details</h2>
        <div class="bill-row"><span>Food subtotal</span><strong>{money(total)}</strong></div>
        <div class="bill-row"><span>Campus pickup</span><span>Free</span></div>
        <a href="/rewards" class="rewards-cart">Campus Rewards · See your demo benefits →</a>
        <div class="bill-row bill-total"><span>Subtotal</span><strong>{money(total)}</strong></div>
        <a
          class="primary full"
          href="/checkout"
          aria-label="Choose pickup window"
          aria-disabled={cart.state.pending > 0}
          onclick={(e) => {
            if (cart.state.pending > 0) e.preventDefault();
          }}
        >
          Choose pickup window →
        </a>
        <p class="muted" style="font-size:.74rem;margin-top:14px">
          Benefits are applied to the confirmed bill at checkout. Payments are simulated.
        </p>
      </aside>
    </div>{:else}<div class="empty warm-empty">
      <h2>Your next break starts with a bite.</h2>
      <p>Choose your favourites or let Budget Builder find a meal that fits.</p>
      <div class="actions" style="justify-content:center">
        <a class="primary" href="/explore">Explore food</a><a class="secondary" href="/food/budget">
          Build a budget meal
        </a>
      </div>
    </div>{/if}
</section>
