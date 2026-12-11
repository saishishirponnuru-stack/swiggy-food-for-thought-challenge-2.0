<script lang="ts">
  import { page } from '$app/state';
  import { money, type Item } from '#lib/domain/model.ts';
  import { foodImage, optionGroups, unitPrice } from '#lib/domain/food.ts';
  import Quantity from './Quantity.svelte';
  let { item, slot }: { item: Item; slot?: string } = $props();
</script>

<article class="food-card">
  <a class="food-image" href={`/vendor/campus-canteen?item=${item.id}`}>
    <img
      src={foodImage(item.image)}
      srcset={`${foodImage(item.image)} 480w, ${foodImage(item.image, true)} 960w`}
      sizes="(max-width:600px) 46vw,(max-width:1100px) 30vw,280px"
      alt={item.name}
      loading="lazy"
      width="480"
      height="360"
    />
  </a>
  <div class="food-copy">
    <span
      class="veg-mark"
      class:nonveg={!item.vegetarian || item.dietary === 'egg'}
      aria-label={item.dietary === 'egg'
        ? 'Contains egg'
        : item.vegetarian
          ? 'Vegetarian'
          : 'Non vegetarian'}
    >
      ●
    </span>
    <h3><a href={`/vendor/campus-canteen?item=${item.id}`}>{item.name}</a></h3>
    <p>{item.description}</p>
    {#if slot}<p class="collection-tag">
        Collect {new Date(slot).toLocaleTimeString('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: 'numeric',
          minute: '2-digit',
        })}
      </p>{/if}
    <div class="food-bottom">
      <div>
        <strong>{money(unitPrice(item))}</strong><small>
          {item.stock - item.walk_in_stock > 0 ? 'Campus pickup' : 'Sold out'}
        </small>
      </div>
      {#if !page.data.role || page.data.role === 'student'}<Quantity {item} />{:else}<a
          class="add"
          href={`/vendor/campus-canteen?item=${item.id}`}
        >
          VIEW
        </a>{/if}
    </div>
    {#if optionGroups(item).length}<a
        class="customize-link"
        href={`/vendor/campus-canteen?item=${item.id}`}
      >
        Options available
      </a>{/if}
  </div>
</article>
