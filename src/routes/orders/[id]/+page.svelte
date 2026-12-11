<script lang="ts">
  import { money, time } from '#lib/domain/model.ts';
  import { act } from '#lib/client.ts';
  import { refreshAll } from '$app/navigation';
  import Live from '#lib/components/Live.svelte';
  import QRCode from 'qrcode';
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  let { data } = $props();
  let error = $state(''),
    notice = $state(''),
    busy = $state(false),
    qr = $state(''),
    manual = $state(''),
    message = $state('');
  const order = $derived(data.order);
  $effect(() => {
    if (['COLLECTED', 'CANCELLED', 'EXPIRED'].includes(order.status)) {
      qr = '';
      manual = '';
      try {
        sessionStorage.removeItem(`campus-pass:${data.user!.id}:${order.id}`);
      } catch {
        /* Saved references are an optional browser convenience. */
      }
    }
  });
  onMount(() => {
    try {
      const saved = JSON.parse(
        sessionStorage.getItem(`campus-pass:${data.user!.id}:${data.order.id}`) ?? 'null',
      );
      if (saved && saved.expires > Date.now()) {
        qr = saved.qr;
        manual = saved.code;
      }
    } catch {
      /* Discard malformed or expired saved references. */
    }
  });
  const states = ['CONFIRMED', 'ACCEPTED', 'PREPARING', 'READY', 'COLLECTED'];
  async function action(name: string, payload: Record<string, unknown> = {}) {
    busy = true;
    error = '';
    try {
      const result = await act(name, { order_id: order.id, ...payload });
      if (name === 'cancel') sessionStorage.removeItem(`campus-pass:${data.user!.id}:${order.id}`);
      if (result.error) {
        error = 'The payment hold expired. Start a new checkout.';
      } else if (name === 'pass') {
        qr = await QRCode.toDataURL(result.secret, { width: 260, margin: 2 });
        manual = result.manual_code;
        sessionStorage.setItem(
          `campus-pass:${data.user!.id}:${order.id}`,
          JSON.stringify({ qr, code: manual, expires: Date.now() + 15 * 60000 }),
        );
      } else if (name === 'reorder') {
        await goto('/cart');
      } else if (name === 'feedback') {
        notice = 'Your issue was recorded for the canteen team.';
        message = '';
      }
      await refreshAll();
    } catch (e) {
      error =
        (e as Error).message === 'EXPIRED'
          ? 'Your checkout hold expired. Review your cart and choose a new collection window.'
          : (e as Error).message;
      try {
        await refreshAll();
      } catch {
        /* Keep the last snapshot while the connection is unavailable. */
      }
    }
    busy = false;
  }
</script>

<section class="page narrow">
  <a class="text-link" href="/orders">All your orders</a>
  <div class="order-head" style="margin-top:24px">
    <div>
      <p class="eyebrow">CAMPUS CANTEEN · {data.pickupCounter}</p>
      <h1>Order {order.token}</h1>
    </div>
    <Live />
  </div>
  <div class="panel">
    <div class="order-head">
      <h2>
        {order.status === 'READY'
          ? 'Your food is ready.'
          : order.status === 'COLLECTED'
            ? 'Enjoy your break.'
            : order.status === 'HELD'
              ? 'One last step.'
              : order.status === 'CANCELLED'
                ? 'Your order was cancelled.'
                : order.status === 'EXPIRED'
                  ? 'Your checkout hold expired.'
                  : 'We have your order.'}
      </h2>
      <span class="status-pill" class:warn={order.delayed}>
        {order.delayed ? 'DELAY REPORTED' : order.status}
      </span>
    </div>
    <p>
      Estimated collection: <strong><time datetime={order.slot}>{time(order.slot)}</time></strong> · {new Intl.DateTimeFormat(
        'en-IN',
        { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short' },
      ).format(new Date(order.slot))}
    </p>
    {#if order.delayed}<p class="notice">
        The kitchen has flagged a delay. Your confirmed window has not been moved. Wait for the
        ready update before collecting.
      </p>{/if}{#if states.includes(order.status)}<ol
        class="order-timeline"
        aria-label="Order progress"
      >
        {#each states as s, j (s)}<li
            class:done={j <= states.indexOf(order.status)}
            aria-current={j === states.indexOf(order.status) ? 'step' : undefined}
          >
            {s.charAt(0) + s.slice(1).toLowerCase()}
          </li>{/each}
      </ol>{/if}
    <ul class="receipt-list">
      {#each order.items as item, index (item.key ?? item.name + index)}<li>
          <span>
            {item.quantity} × {item.name}<small class="cart-options" style="display:block">
              {item.option_names?.join(' · ')}
            </small>
          </span><strong>
            {money(item.quantity * item.price)}
          </strong>
        </li>{/each}
    </ul>
    {#if order.reward_points}<div class="bill-row">
        <span>Food subtotal</span><strong>
          {money(order.subtotal ?? order.total + order.reward_points)}
        </strong>
      </div>
      <div class="bill-row positive">
        <span>Campus Rewards · {order.reward_points} credits</span><strong>
          −{money(order.reward_points)}
        </strong>
      </div>{/if}
    <div class="bill-row bill-total">
      <span>Total · simulated</span><strong>{money(order.total)}</strong>
    </div>
    <p class="muted">
      Payment: {order.payment.toLowerCase().replaceAll('_', ' ')} · No real money moved.
    </p>
    {#if order.status === 'EXPIRED'}<p class="notice">
        Your cart is still available. Stock and capacity will be checked again.
      </p>
      <a class="secondary" href="/cart">Review cart & choose a new window</a>{/if}
    {#if order.status === 'HELD'}<aside class="notice">
        Your hold expires at {time(order.expires_at)}. Payment is a local simulation. No card, UPI
        PIN or bank account is needed.
      </aside>
      <div class="actions">
        <button
          class="primary"
          disabled={busy}
          onclick={() => action('pay', { outcome: 'success' })}
        >
          Simulate successful payment
        </button><button
          class="secondary"
          disabled={busy}
          onclick={() => action('pay', { outcome: 'pending' })}
        >
          Simulate pending
        </button><button
          class="secondary"
          disabled={busy}
          onclick={() => action('pay', { outcome: 'failure' })}
        >
          Simulate failure
        </button>
      </div>{/if}{#if ['HELD', 'CONFIRMED', 'ACCEPTED'].includes(order.status)}<div class="actions">
        <button class="secondary" disabled={busy} onclick={() => action('cancel')}>
          Cancel order
        </button>
      </div>{/if}{#if order.payment === 'SUCCEEDED' && !['COLLECTED', 'CANCELLED', 'EXPIRED'].includes(order.status)}<div
        class="actions"
      >
        <button class="primary" disabled={busy} onclick={() => action('pass')}>
          {qr ? 'Replace pickup pass' : 'Show pickup pass'}
        </button>
      </div>{/if}{#if error}<p class="error" role="alert" style="margin-top:20px">
        {error}
      </p>{/if}{#if notice}<p class="success" role="status">
        {notice}
      </p>{/if}{#if qr && order.payment === 'SUCCEEDED' && !['COLLECTED', 'CANCELLED', 'EXPIRED'].includes(order.status)}<div
        class="pickup-pass"
      >
        <p class="eyebrow">YOUR PRIVATE PICKUP PASS</p>
        <img src={qr} alt="Single-use pickup QR code" />
        <div class="token">{manual}</div>
        <a class="secondary" href={`/orders/${order.id}/pickup`}>Open full-screen pickup pass</a>
        <p>Present this at {data.pickupCounter} when the order is ready.</p>
        <small>
          A replacement pass revokes the previous one. Keep this code private. Handover requires the
          terminal to be online.
        </small>
      </div>{/if}
  </div>
  {#if order.payment === 'SUCCEEDED'}<section class="panel">
      <h2>Something we should know?</h2>
      <label for="issue">Report an order issue</label><textarea
        id="issue"
        bind:value={message}
        maxlength="1000"
        placeholder="Tell the canteen team what happened. Do not include sensitive information."
      ></textarea><button
        class="secondary"
        disabled={busy || message.trim().length < 5}
        onclick={() => action('feedback', { message: message.trim() })}
      >
        Send issue to canteen
      </button>
    </section>{/if}{#if ['COLLECTED', 'CANCELLED'].includes(order.status)}<button
      class="secondary"
      disabled={busy}
      onclick={() => action('reorder')}
    >
      Reorder at current prices · replaces cart
    </button>{/if}<button class="secondary" onclick={() => window.print()}>
    Print demo receipt
  </button>
</section>
