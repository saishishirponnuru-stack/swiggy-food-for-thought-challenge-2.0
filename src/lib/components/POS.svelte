<script lang="ts">
  import { page } from '$app/state';
  import { money, type Item } from '#lib/domain/model.ts';
  import { act } from '#lib/client.ts';
  import { optionGroups, defaultOptions, unitPrice } from '#lib/domain/food.ts';
  import { foodMatches } from '#lib/domain/search.ts';
  let { items }: { items: Item[] } = $props();
  let quantities = $state<Record<string, number>>({}),
    slots = $state<string[]>([]),
    selected = $state(''),
    message = $state(''),
    busy = $state(false),
    tender = $state('cash');
  let idempotency: string | undefined;
  let query = $state(''),
    category = $state('All'),
    options = $state<Record<string, string[]>>({});
  function changed() {
    slots = [];
    selected = '';
    idempotency = undefined;
  }
  function configure(item: Item, groupId: string, value: string) {
    const group = optionGroups(item).find((g) => g.id === groupId)!;
    options[item.id] = [
      ...(options[item.id] ?? defaultOptions(item)).filter(
        (id) => !group.options.some((o) => o.id === id),
      ),
      ...(value ? [value] : []),
    ];
    changed();
  }
  function multiple(item: Item, id: string, checked: boolean) {
    const current = options[item.id] ?? defaultOptions(item);
    options[item.id] = checked
      ? [...current.filter((x) => x !== id), id]
      : current.filter((x) => x !== id);
    changed();
  }
  let receipt = $state<{
    token: string;
    items: {
      name: string;
      quantity: number;
      price: number;
      key?: string;
      option_names?: string[];
    }[];
    total: number;
    code: string;
    qr: string;
    tender: string;
  } | null>(null);
  const lines = $derived(
    items
      .filter((i) => quantities[i.id] > 0)
      .map((i) => ({
        item_id: i.id,
        quantity: quantities[i.id],
        price: unitPrice(i, options[i.id] ?? defaultOptions(i)),
        options: options[i.id] ?? defaultOptions(i),
      })),
  );
  const total = $derived(lines.reduce((s, l) => s + l.quantity * l.price, 0));
  async function offer() {
    busy = true;
    message = '';
    try {
      slots = await act('offers', { lines });
      selected = slots[0] ?? '';
      if (!slots.length) message = 'No feasible slot. Check hours, stock and station status.';
    } catch (e) {
      message = (e as Error).message;
    }
    busy = false;
  }
  async function confirm() {
    busy = true;
    const snapshot = structuredClone($state.snapshot(lines)),
      readyWindow = selected,
      recordedTender = tender;
    try {
      idempotency ??= crypto.randomUUID();
      const o = await act('reserve', { lines: snapshot, slot: readyWindow, idempotency });
      await act('pay', { order_id: o.id, outcome: 'success', tender: recordedTender });
      const pass = await act('pass', { order_id: o.id });
      const { default: QRCode } = await import('qrcode');
      receipt = {
        token: o.token,
        items: o.items,
        total: o.total,
        code: pass.manual_code,
        qr: await QRCode.toDataURL(pass.secret, { width: 180, margin: 2 }),
        tender: recordedTender,
      };
      message = `Walk-in token ${o.token} confirmed · merchant-attested ${tender === 'cash' ? 'cash' : 'external UPI'}.`;
      quantities = {};
      slots = [];
      idempotency = undefined;
    } catch (e) {
      message = (e as Error).message;
    }
    busy = false;
  }
</script>

<h2>Walk-in, connected.</h2>
<p class="muted">
  Fictional POS. Stock and capacity use the same admission system as student orders.
</p>
<div class="checkout-grid pos-catalogue">
  <div class="panel">
    <label class="field">
      Search POS menu<input bind:value={query} disabled={busy} placeholder="Dish name or keyword" />
    </label><label class="field">
      POS category<select bind:value={category} disabled={busy}>
        <option>All</option>{#each [...new Set(items.map((i) => i.category))] as c (c)}<option>
            {c}
          </option>{/each}
      </select>
    </label>
    {#each items.filter((i) => i.active && foodMatches(i, query) && (category === 'All' || i.category === category)) as item (item.id)}<div
        class="cart-line"
      >
        <div class="line-copy">
          <h3>{item.name}</h3>
          <span>
            {money(unitPrice(item, options[item.id] ?? defaultOptions(item)))} · {item.stock} available
          </span>
          {#each optionGroups(item) as group (group.id)}{#if group.max > 1}<fieldset
                class="option-group"
              >
                <legend>
                  {item.name} · {group.name} · {group.min}–{group.max} choices
                </legend>{#each group.options.filter((o) => o.active !== false) as option (option.id)}<label
                    class="check-field"
                  >
                    <input
                      type="checkbox"
                      disabled={busy}
                      checked={(options[item.id] ?? defaultOptions(item)).includes(option.id)}
                      onchange={(e) => multiple(item, option.id, e.currentTarget.checked)}
                    />{option.label}
                    {option.price ? '+' + money(option.price) : ''}
                  </label>{/each}
              </fieldset>{:else}<label class="field">
                {item.name} · {group.name}<select
                  disabled={busy}
                  value={(options[item.id] ?? defaultOptions(item)).find((id) =>
                    group.options.some((o) => o.id === id),
                  ) ?? ''}
                  onchange={(e) => configure(item, group.id, e.currentTarget.value)}
                >
                  {#if group.min === 0}<option value="">
                      None
                    </option>{/if}{#each group.options.filter((o) => o.active !== false) as option (option.id)}<option
                      value={option.id}
                    >
                      {option.label}
                      {option.price ? '+' + money(option.price) : ''}
                    </option>{/each}
                </select>
              </label>{/if}{/each}
        </div>
        <div class="stepper">
          <button
            aria-label={`Remove ${item.name}`}
            disabled={busy || !quantities[item.id]}
            onclick={() => {
              quantities[item.id] = Math.max(0, (quantities[item.id] ?? 0) - 1);
              changed();
            }}
          >
            −
          </button><span>{quantities[item.id] ?? 0}</span><button
            disabled={busy || (quantities[item.id] ?? 0) >= Math.min(10, item.stock)}
            aria-label={`Add ${item.name}`}
            onclick={() => {
              quantities[item.id] = (quantities[item.id] ?? 0) + 1;
              changed();
            }}
          >
            +
          </button>
        </div>
      </div>{/each}
  </div>
  <aside class="panel">
    <h2>{money(total)}</h2>
    <label class="field">
      Merchant-attested tender<select bind:value={tender} disabled={busy}>
        <option value="cash">Cash · recorded only</option><option value="external_upi">
          External UPI · recorded only
        </option>
      </select>
    </label>
    <p class="notice">
      Do not collect real money in this prototype. Neither tender is processed or verified by
      Swiggy.
    </p>
    {#if slots.length}<label class="field">
        Ready window<select
          bind:value={selected}
          disabled={busy}
          onchange={() => (idempotency = undefined)}
        >
          {#each slots as slot (slot)}<option value={slot}>
              {new Date(slot).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
            </option>{/each}
        </select>
      </label><button class="primary full" disabled={busy} onclick={confirm}>
        Confirm demo tender & order
      </button>{:else}<button class="primary full" disabled={busy || !lines.length} onclick={offer}>
        Check kitchen capacity
      </button>{/if}{#if message}<p class="notice" role="status" style="margin-top:20px">
        {message}
      </p>{/if}
  </aside>
</div>

{#if receipt}<section class="panel pos-receipt">
    <p class="eyebrow">FICTIONAL WALK-IN RECEIPT · {page.data.pickupCounter}</p>
    <h2>Token {receipt.token}</h2>
    <ul class="receipt-list">
      {#each receipt.items as item, index (item.key ?? item.name + index)}<li>
          <span>
            {item.quantity} × {item.name}<small>{item.option_names?.join(' · ')}</small>
          </span><strong>
            {money(item.price * item.quantity)}
          </strong>
        </li>{/each}
    </ul>
    <p>
      <strong>{money(receipt.total)}</strong> · merchant-attested {receipt.tender === 'cash'
        ? 'cash'
        : 'external UPI'} · simulation only
    </p>
    <img src={receipt.qr} alt="Private walk-in pickup QR" width="180" height="180" />
    <p>Private pickup code: <strong class="pos-code">{receipt.code}</strong></p>
    <p class="muted">
      Present when ready. Online authorized handover required. This is not a tax invoice or a
      verified payment record.
    </p>
    <button class="secondary" onclick={() => window.print()}>Print pickup receipt</button>
  </section>{/if}
