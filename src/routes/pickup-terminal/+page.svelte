<script lang="ts">
  import { page } from '$app/state';
  import { act } from '#lib/client.ts';
  import { onDestroy, tick } from 'svelte';
  import type { IScannerControls } from '@zxing/browser';
  let credential = $state(''),
    message = $state(''),
    error = $state(''),
    busy = $state(false),
    camera = $state(false),
    video = $state<HTMLVideoElement>();
  let controls: IScannerControls | undefined;
  let match = $state<{
    token: string;
    items: { name: string; quantity: number; key?: string; option_names?: string[] }[];
    status: string;
  } | null>(null);
  onDestroy(() => controls?.stop());
  async function lookup() {
    busy = true;
    error = '';
    match = null;
    message = '';
    credential = credential.trim();
    try {
      match = await act('lookup', { credential });
    } catch (e) {
      error = (e as Error).message;
    }
    busy = false;
  }
  async function redeem() {
    busy = true;
    error = '';
    try {
      const r = await act('redeem', { credential });
      message = `${r.token} collected. Handover recorded.`;
      match = null;
      credential = '';
    } catch (e) {
      error = (e as Error).message;
      match = null;
    }
    busy = false;
  }
  async function scan() {
    camera = true;
    error = '';
    try {
      await tick();
      const { BrowserQRCodeReader } = await import('@zxing/browser');
      const reader = new BrowserQRCodeReader();
      controls = await reader.decodeFromVideoDevice(undefined, video!, (result) => {
        if (result) {
          credential = result.getText();
          controls?.stop();
          camera = false;
          void lookup();
        }
      });
    } catch {
      error = 'Camera is unavailable. Use the manual pickup code instead.';
      camera = false;
    }
  }
</script>

<section class="ops-page scanner">
  <p class="eyebrow">{page.data.pickupCounter} · PICKUP TERMINAL</p>
  <h1>A good handover.</h1>
  <p class="muted">
    Scan the private QR or enter the six-digit code. Verify the items, then explicitly confirm
    collection.
  </p>
  <div class="panel">
    {#if camera}<video bind:this={video} autoplay muted playsinline aria-label="Pickup QR scanner"
      ></video><button
        class="secondary"
        onclick={() => {
          controls?.stop();
          camera = false;
        }}
      >
        Stop camera
      </button>{:else}<button class="secondary full" onclick={scan}>Start QR camera</button>{/if}
    <form
      onsubmit={(e) => {
        e.preventDefault();
        lookup();
      }}
      style="margin-top:24px"
    >
      <div class="field">
        <label for="credential">Pickup code or QR credential</label><input
          id="credential"
          bind:value={credential}
          autocomplete="off"
          maxlength="64"
          required
        />
      </div>
      <button class="primary full" disabled={busy || !credential}>Check pickup</button>
    </form>
    {#if error}<p class="error" role="alert" style="margin-top:20px">{error}</p>{/if}{#if message}<p
        class="success"
        role="status"
        style="margin-top:20px"
      >
        {message}
      </p>{/if}{#if match}<section class="pickup-pass">
        <h2>Ready · {match.token}</h2>
        <ul class="receipt-list">
          {#each match.items as i, index (i.key ?? i.name + index)}<li>
              {i.quantity} × {i.name}<small>{i.option_names?.join(' · ')}</small>
            </li>{/each}
        </ul>
        <button class="primary full" disabled={busy} onclick={redeem}>Confirm handover</button>
      </section>{/if}
  </div>
  <p class="muted">
    Single use · Vendor scoped · Online confirmation required. Camera access needs localhost or
    trusted HTTPS.
  </p>
</section>
