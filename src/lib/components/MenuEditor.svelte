<script lang="ts">
  import type { Item } from '#lib/domain/model.ts';
  import { foodImage, optionGroups, type OptionGroup } from '#lib/domain/food.ts';
  import { act } from '#lib/client.ts';
  import { refreshAll } from '$app/navigation';
  let { items }: { items: Item[] } = $props();
  const fresh = () => ({
    id: null as string | null,
    name: '',
    description: '',
    category: 'Breakfast',
    price: 3000,
    stock: 20,
    station: 'griddle',
    minutes: 3,
    dietary: 'veg',
    active: true,
    image: 'dosa',
    allergens: 'Not verified. Ask the canteen about ingredients and cross-contact.',
    available_from: 540,
    available_to: 1050,
    available_days: [1, 2, 3, 4, 5, 6],
  });
  let draft = $state(fresh()),
    groups = $state([] as OptionGroup[]),
    keywords = $state(''),
    selected = $state(''),
    busy = $state(false),
    message = $state('');
  function edit(id: string) {
    const item = items.find((item) => item.id === id);
    if (!item) {
      draft = fresh();
      groups = [];
      keywords = '';
      return;
    }
    draft = {
      id: item.id,
      name: item.name,
      description: item.description,
      category: item.category,
      price: item.price,
      stock: item.stock,
      station: item.station,
      minutes: item.minutes,
      dietary: item.dietary,
      active: item.active,
      image: item.image,
      allergens: item.allergens,
      available_from: item.available_from,
      available_to: item.available_to,
      available_days: [...item.available_days],
    };
    groups = structuredClone($state.snapshot(optionGroups(item))).map((group) => ({
      ...group,
      options: group.options.map((option) => ({
        ...option,
        active: option.active ?? true,
        default: option.default ?? false,
        minutes: option.minutes ?? 0,
        units: option.units ?? 0,
      })),
    }));
    keywords = item.keywords.join(', ');
  }
  const uid = () => crypto.randomUUID().slice(0, 8);
  async function save() {
    busy = true;
    message = '';
    try {
      await act('menu_save', {
        ...draft,
        configuration: $state.snapshot(groups),
        keywords: keywords
          .split(',')
          .map((word) => word.trim())
          .filter(Boolean),
      });
      message = 'Food details saved. Existing order snapshots are unchanged.';
      await refreshAll();
    } catch (error) {
      message = (error as Error).message;
    }
    busy = false;
  }
</script>

<details class="panel menu-editor">
  <summary>Add or edit food, hours and options</summary><label class="field">
    Choose a dish<select
      aria-label="Choose a dish"
      bind:value={selected}
      onchange={(event) => edit(event.currentTarget.value)}
    >
      <option value="">Create a new fictional dish</option>{#each items as item (item.id)}<option
          value={item.id}
        >
          {item.name}
        </option>{/each}
    </select>
  </label>
  <form
    onsubmit={(event) => {
      event.preventDefault();
      void save();
    }}
  >
    <div class="form-grid">
      <label class="field">
        Food name<input bind:value={draft.name} minlength="2" maxlength="100" required />
      </label><label class="field">
        Category<select bind:value={draft.category}>
          {#each ['Breakfast', 'Meals', 'Rice', 'Snacks', 'Drinks', 'Sweets'] as category (category)}<option>
              {category}
            </option>{/each}
        </select>
      </label><label class="field">
        Price · paise<input
          type="number"
          min="100"
          max="100000"
          step="1"
          bind:value={draft.price}
          required
        />
      </label><label class="field">
        Dietary classification<select bind:value={draft.dietary}>
          <option value="veg">Vegetarian</option><option value="egg">Contains egg</option><option
            value="nonveg"
          >
            Non vegetarian
          </option>
        </select>
      </label><label class="field">
        Description<textarea bind:value={draft.description} minlength="3" maxlength="500" required
        ></textarea>
      </label><label class="field">
        Ingredients / allergen information<textarea bind:value={draft.allergens} maxlength="500"
        ></textarea>
      </label><label class="field">
        Preparation station<select bind:value={draft.station}>
          {#each ['griddle', 'hot', 'drinks'] as station (station)}<option>{station}</option>{/each}
        </select>
      </label><label class="field">
        Preparation minutes<input
          type="number"
          min="1"
          max="20"
          bind:value={draft.minutes}
          required
        />
      </label><label class="field">
        Available from · minute of day<input
          type="number"
          min="0"
          max="1439"
          bind:value={draft.available_from}
          required
        />
      </label><label class="field">
        Available until · minute of day<input
          type="number"
          min="1"
          max="1440"
          bind:value={draft.available_to}
          required
        />
      </label><label class="field">
        {draft.id ? 'Current stock · adjust in Stock' : 'Opening stock'}<input
          type="number"
          min="0"
          max="10000"
          bind:value={draft.stock}
          disabled={!!draft.id}
        />
      </label><label class="field">
        Search aliases<input bind:value={keywords} placeholder="dosa, dosai" />
      </label><label class="field">
        Food photograph<select bind:value={draft.image}>
          {#each [...new Set(items.map((item) => item.image))] as image (image)}<option
              value={image}
            >
              {image.replaceAll('-', ' ')}
            </option>{/each}
        </select><img
          class="menu-preview"
          src={foodImage(draft.image)}
          alt="Selected food demonstration photograph"
          width="120"
          height="90"
        />
      </label><label class="check-field">
        <input type="checkbox" bind:checked={draft.active} />Available for new orders
      </label>
    </div>
    <fieldset class="option-group">
      <legend>Available days</legend>
      <div class="actions">
        {#each ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as day, index (day)}<label
            class="check-field"
          >
            <input type="checkbox" bind:group={draft.available_days} value={index + 1} />{day}
          </label>{/each}
      </div>
    </fieldset>
    <h3>Portions and customizations</h3>
    <p class="muted">
      Prices are in paise. Extra ingredient units consume additional portions from this item’s
      stock; extra minutes affect preparation capacity.
    </p>
    {#each groups as group, index (group.id)}<fieldset class="option-group">
        <legend>Choice group {index + 1}</legend>
        <div class="form-grid">
          <label class="field">Group name<input bind:value={group.name} required /></label><label
            class="field"
          >
            Minimum selections<input type="number" min="0" max="5" bind:value={group.min} />
          </label><label class="field">
            Maximum selections<input type="number" min="1" max="6" bind:value={group.max} />
          </label>
        </div>
        {#each group.options as option (option.id)}<div class="option-editor">
            <label class="field">Option<input bind:value={option.label} required /></label><label
              class="field"
            >
              Extra paise<input
                type="number"
                min="0"
                max="10000"
                step="1"
                bind:value={option.price}
              />
            </label><label class="field">
              Extra minutes<input type="number" min="0" max="10" bind:value={option.minutes} />
            </label><label class="field">
              Extra stock units<input type="number" min="0" max="4" bind:value={option.units} />
            </label><label class="check-field">
              <input type="checkbox" bind:checked={option.default} />Default
            </label><label class="check-field">
              <input type="checkbox" bind:checked={option.active} />Enabled
            </label><button
              type="button"
              class="text-link"
              onclick={() =>
                (group.options = group.options.filter((value) => value.id !== option.id))}
            >
              Remove option
            </button>
          </div>{/each}
        <div class="actions">
          <button
            type="button"
            class="secondary"
            onclick={() =>
              (group.options = [
                ...group.options,
                {
                  id: 'option-' + uid(),
                  label: 'New option',
                  price: 0,
                  minutes: 0,
                  units: 0,
                  active: true,
                  default: false,
                },
              ])}
          >
            Add option
          </button><button
            type="button"
            class="text-link"
            onclick={() => (groups = groups.filter((value) => value.id !== group.id))}
          >
            Remove choice group
          </button>
        </div>
      </fieldset>{/each}
    <div class="actions">
      <button
        type="button"
        class="secondary"
        onclick={() =>
          (groups = [
            ...groups,
            {
              id: 'choice-' + uid(),
              name: 'Choose an accompaniment',
              min: 0,
              max: 1,
              options: [
                {
                  id: 'option-' + uid(),
                  label: 'Extra accompaniment',
                  price: 500,
                  minutes: 0,
                  units: 0,
                  active: true,
                  default: false,
                },
              ],
            },
          ])}
      >
        Add choice group
      </button><button class="primary" disabled={busy}>Save food details</button>
    </div>
    {#if message}<p class="notice" role="status">{message}</p>{/if}
  </form>
</details>
