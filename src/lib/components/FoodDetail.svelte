<script lang="ts">
  import { money, type Item } from '#lib/domain/model.ts';
  import { foodImage, optionGroups, defaultOptions, unitPrice } from '#lib/domain/food.ts';
  import { act } from '#lib/client.ts';
  import { useCart } from '#lib/cart.svelte.ts';
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { onMount } from 'svelte';
  let { item, favourite, user }: { item: Item; favourite: boolean; user: unknown } = $props();
  const cart = useCart();
  let saved = $state(false),
    message = $state(''),
    mounted = $state(false),
    options = $state([] as string[]),
    quantity = $state(1);
  const groups = $derived(optionGroups(item));
  const price = $derived(unitPrice(item, options));
  onMount(() => {
    mounted = true;
  });
  $effect(() => {
    saved = favourite;
    options = defaultOptions(item);
    quantity = 1;
  });
  function toggle(groupIndex: number, id: string, checked: boolean) {
    const group = groups[groupIndex];
    if (group.max === 1)
      options = options.filter((value) => !group.options.some((option) => option.id === value));
    else options = options.filter((value) => value !== id);
    if (checked) options = [...options, id].sort();
  }
  const valid = $derived(
    groups.every((group) => {
      const count = group.options.filter((option) => options.includes(option.id)).length;
      return count >= group.min && count <= group.max;
    }),
  );
  async function save() {
    if (!user) {
      await goto('/login');
      return;
    }
    try {
      const result = await act('favourite', { item_id: item.id });
      saved = result.saved;
    } catch (error) {
      message = (error as Error).message;
    }
  }
  async function add() {
    if (!user) {
      await goto('/login');
      return;
    }
    await cart.change(item, quantity, options);
  }
</script>

<section class="detail-grid">
  <img
    class="detail-image"
    src={foodImage(item.image, true)}
    alt={item.name}
    width="960"
    height="720"
  />
  <div class="detail-info">
    <p class="eyebrow">
      {item.dietary === 'egg' ? 'CONTAINS EGG' : item.vegetarian ? 'VEGETARIAN' : 'NON VEGETARIAN'} ·
      CAMPUS CANTEEN
    </p>
    <h2>{item.name}</h2>
    <p>{item.description}</p>
    <strong class="detail-price">{money(price)}</strong>
    <p class="muted" style="font-size:.8rem;margin-top:12px">
      Preparation estimate {item.minutes} min before packing · Collection is checked at checkout.
    </p>
    {#each groups as group, index (group.id)}<fieldset class="option-group">
        <legend>
          {group.name}
          <small>
            ({group.min > 0 ? 'Choose ' + group.min : 'Optional'}{group.max > 1
              ? ', up to ' + group.max
              : ''})
          </small>
        </legend>{#each group.options as option (option.id)}<label class="option-choice">
            <span>
              <input
                type={group.max === 1 ? 'radio' : 'checkbox'}
                name={group.id}
                checked={options.includes(option.id)}
                disabled={option.active === false}
                onchange={(event) => toggle(index, option.id, event.currentTarget.checked)}
              />{option.label}
            </span><strong>{option.price > 0 ? '+' + money(option.price) : 'Included'}</strong>
          </label>{/each}
      </fieldset>{/each}
    <p class="detail-allergens">
      {item.allergens} Demo food photography does not verify ingredients or portion sizes.
    </p>
    {#if !page.data.role || page.data.role === 'student'}<div class="detail-actions">
        <label class="field">
          Quantity<input
            aria-label="Food quantity"
            type="number"
            min="1"
            max="10"
            bind:value={quantity}
          />
        </label><button
          class="primary"
          disabled={!mounted ||
            !valid ||
            quantity < 1 ||
            quantity > 10 ||
            !item.active ||
            item.stock <= item.walk_in_stock}
          onclick={add}
        >
          Add to my cart · {money(price * quantity)}
        </button>
      </div>
      {#if cart.quantity(item) > 0}<a class="text-link" href="/cart">
          {cart.quantity(item)} in your cart · Review your choices →
        </a>{/if}
      <div class="actions">
        <button class="secondary" disabled={!mounted} onclick={save}>
          {saved ? 'Saved to favourites' : 'Save favourite'}
        </button>
      </div>{:else}<a class="secondary" href="/profile">
        Use a student account to order
      </a>{/if}{#if message}<p class="error" role="alert">{message}</p>{/if}
  </div>
</section>
