<script lang="ts">
  import { onMount } from 'svelte';
  import { act } from '#lib/client.ts';
  import { time } from '#lib/domain/model.ts';
  import Live from '#lib/components/Live.svelte';
  import QRCode from 'qrcode';
  let { data } = $props();
  let qr = $state(''),
    code = $state(''),
    busy = $state(false),
    error = $state('');
  const key = $derived(`campus-pass:${data.user!.id}:${data.order.id}`);
  const eligible = $derived(
    data.order.payment === 'SUCCEEDED' &&
      !['COLLECTED', 'CANCELLED', 'EXPIRED'].includes(data.order.status),
  );
  onMount(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(key) ?? 'null');
      if (saved && saved.expires > Date.now()) {
        qr = saved.qr;
        code = saved.code;
      }
    } catch {
      /* Invalid saved passes are discarded. */
    }
  });
  $effect(() => {
    if (!eligible) {
      qr = '';
      code = '';
      if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem(key);
    }
  });
  async function generate() {
    busy = true;
    error = '';
    try {
      const p = await act('pass', { order_id: data.order.id });
      qr = await QRCode.toDataURL(p.secret, { width: 420, margin: 3 });
      code = p.manual_code;
      sessionStorage.setItem(key, JSON.stringify({ qr, code, expires: Date.now() + 15 * 60000 }));
    } catch (e) {
      error = (e as Error).message;
    }
    busy = false;
  }
</script>

<section class="full-pickup">
  <a class="text-link" href={`/orders/${data.order.id}`}>← Order details</a>
  <p class="eyebrow">PRIVATE PICKUP PASS · {data.pickupCounter}</p>
  <h1>
    {data.order.status === 'READY'
      ? 'Ready to collect.'
      : data.order.status === 'COLLECTED'
        ? 'Handover complete.'
        : 'Your campus pickup.'}
  </h1>
  <p>Order <strong>{data.order.token}</strong> · Collection {time(data.order.slot)}</p>
  <Live />{#if eligible}{#if qr}<img
        src={qr}
        alt="Single-use pickup QR code"
        width="420"
        height="420"
      />
      <p class="pickup-code">{code}</p>
      <p>Show this screen at {data.pickupCounter} <strong>when ready</strong>.</p>{:else}<p>
        Generate a private QR and six-digit manual code for this order.
      </p>{/if}<button class="secondary" disabled={busy} onclick={generate}>
      {qr ? 'Replace pickup pass' : 'Generate pickup pass'}
    </button>
    <p class="muted">
      A replacement revokes the previous pass. Handover requires an online authorized operator. Keep
      this screen private.
    </p>{:else}<p class="notice">This order has no active pickup pass.</p>{/if}{#if error}<p
      role="alert"
      class="error"
    >
      {error}
    </p>{/if}<a class="secondary" href="/campus/map">Collection guide</a>
</section>
