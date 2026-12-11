import { getContext, setContext } from 'svelte';
import { goto } from '$app/navigation';
import type { Item, Line } from '#lib/domain/model.ts';
import { defaultOptions, lineKey, unitPrice, optionGroups } from '#lib/domain/food.ts';
type Change = { item_id: string; options: string[]; delta: number };
type Pending = { request_id: string; changes?: Change[]; clear?: boolean };
const KEY = Symbol('campus-cart');
export function createCart() {
  const state = $state({
    lines: [] as Line[],
    pending: 0,
    message: '',
    ready: false,
    user: null as string | null,
  });
  let canonical: Line[] = [];
  let canonicalVersion = 0,
    syncRead = 0;
  let queue: Pending[] = [];
  let running = false;
  let epoch = 0;
  let channel: BroadcastChannel | undefined;
  let hydrated = false;
  let recoveryLines: Line[] | null = null;
  // Command-only cache: UI changes are emitted through render(), not by observing this Map.
  // eslint-disable-next-line svelte/prefer-svelte-reactivity
  const products = new Map<string, Item>();
  function persist() {
    if (!hydrated || !state.user) return;
    try {
      const key = 'campus-cart-pending:' + state.user;
      if (queue.length)
        sessionStorage.setItem(
          key,
          JSON.stringify({
            requests: queue,
            products: [...products.values()],
            lines: state.lines,
            created: Date.now(),
          }),
        );
      else sessionStorage.removeItem(key);
    } catch {
      /* Recovery storage is optional; server validation remains authoritative. */
    }
  }
  function resume() {
    hydrated = true;
    if (state.user && !queue.length) {
      try {
        const saved = JSON.parse(
          sessionStorage.getItem('campus-cart-pending:' + state.user) ?? 'null',
        );
        if (
          saved &&
          Date.now() - saved.created < 86400000 &&
          Array.isArray(saved.requests) &&
          saved.requests.length <= 200 &&
          saved.requests.every(
            (r: Pending) =>
              typeof r.request_id === 'string' &&
              (r.clear === true ||
                (Array.isArray(r.changes) &&
                  r.changes.every(
                    (c) =>
                      typeof c.item_id === 'string' &&
                      Number.isInteger(c.delta) &&
                      Math.abs(c.delta) <= 10 &&
                      Array.isArray(c.options),
                  ))),
          )
        ) {
          queue = saved.requests;
          for (const item of saved.products ?? []) products.set(item.id, item);
          recoveryLines = Array.isArray(saved.lines) ? saved.lines : null;
        }
      } catch {
        /* Discard malformed recovery state. */
      }
    }
    render();
    if (queue.length) void pump(); // Otherwise the layout already supplied a versioned server snapshot.
  }
  function apply(lines: Line[], request: Pending) {
    if (request.clear) return [];
    const next = lines.map((l) => ({ ...l, key: l.key ?? lineKey(l.item_id, l.options ?? []) }));
    for (const change of request.changes ?? []) {
      const item = products.get(change.item_id),
        key = lineKey(change.item_id, change.options);
      const index = next.findIndex((l) => l.key === key);
      const quantity = (next[index]?.quantity ?? 0) + change.delta;
      if (quantity <= 0) {
        if (index >= 0) next.splice(index, 1);
      } else if (item) {
        const options = optionGroups(item)
          .flatMap((g) => g.options)
          .filter((o) => change.options.includes(o.id));
        const line = {
          item_id: item.id,
          key,
          quantity,
          price: unitPrice(item, change.options),
          options: change.options,
          option_names: options.map((o) => o.label),
          name: item.name,
          image: item.image,
        };
        if (index >= 0) next[index] = line;
        else next.push(line);
      }
    }
    return next;
  }
  function render() {
    state.lines = recoveryLines ?? queue.reduce(apply, canonical);
    state.pending = queue.length;
    persist();
  }
  async function sync() {
    if (!state.user || running) return;
    if (queue.length) {
      void pump();
      return;
    }
    const version = epoch,
      read = ++syncRead;
    try {
      const response = await fetch('/api/cart', { signal: AbortSignal.timeout(10000) });
      if (response.ok) {
        const result = await response.json();
        const revision = Number(response.headers.get('X-Campus-Cart-Revision') ?? 0);
        if (
          version === epoch &&
          read === syncRead &&
          revision >= canonicalVersion &&
          !running &&
          !queue.length
        ) {
          canonicalVersion = revision;
          canonical = result;
          render();
        }
      }
    } catch {
      /* Retain the last confirmed cart during interruption. */
    }
  }
  async function pump() {
    if (running) return;
    running = true;
    while (queue.length) {
      const request = queue[0],
        version = epoch;
      let rejected = false;
      try {
        let response: Response | undefined;
        for (let attempt = 0; attempt < 2; attempt++) {
          try {
            response = await fetch('/api/cart', {
              method: 'POST',
              keepalive: true,
              signal: AbortSignal.timeout(10000),
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(request),
            });
            break;
          } catch {
            if (version !== epoch) break;
            if (attempt === 1)
              throw Error('Cart connection interrupted. Check your connection and try again.');
          }
        }
        if (version !== epoch) continue;
        const result = await response!.json();
        if (version !== epoch) continue;
        if (!response!.ok) {
          rejected = response!.status < 500;
          throw Error(result.message ?? 'Could not update your cart.');
        }
        recoveryLines = null;
        const revision = Number(response!.headers.get('X-Campus-Cart-Revision') ?? 0);
        if (revision >= canonicalVersion) {
          canonical = result;
          canonicalVersion = revision;
        }
        queue.shift();
        state.message = '';
        channel?.postMessage({ changed: true });
      } catch (error) {
        if (version !== epoch) continue;
        if (!rejected) {
          state.message =
            'Cart update is unconfirmed. Reconnect or return to this tab to retry the same update.';
          render();
          running = false;
          return;
        }
        recoveryLines = null;
        queue.shift();
        state.message = (error as Error).message;
      }
      render();
    }
    running = false;
    await sync();
  }
  function connect(user: string | null, lines: Line[], revision = 0) {
    if (state.user !== user) {
      epoch++;
      queue = [];
      recoveryLines = null;
      products.clear();
      canonical = lines;
      canonicalVersion = revision;
      syncRead++;
      state.user = user;
      state.message = '';
      channel?.close();
      channel = undefined;
      if (user && typeof window !== 'undefined' && typeof BroadcastChannel !== 'undefined') {
        channel = new BroadcastChannel('campus-cart:' + user);
        channel.onmessage = () => void sync();
      }
      if (hydrated) {
        resume();
        return;
      }
    } else if (!queue.length && !running && revision >= canonicalVersion) {
      canonical = lines;
      canonicalVersion = revision;
      syncRead++;
    }
    state.ready = true;
    render();
  }
  function submit(request: Pending) {
    if (recoveryLines) recoveryLines = apply(recoveryLines, request);
    queue.push(request);
    render();
    void pump();
  }
  async function change(item: Item, delta: number, options = defaultOptions(item)) {
    if (!state.user) {
      await goto('/login');
      return;
    }
    products.set(item.id, item);
    submit({
      request_id: crypto.randomUUID(),
      changes: [{ item_id: item.id, delta, options: [...options].sort() }],
    });
  }
  async function bundle(items: Item[]) {
    if (!state.user) {
      await goto('/login');
      return;
    }
    for (const item of items) products.set(item.id, item);
    submit({
      request_id: crypto.randomUUID(),
      changes: items.map((item) => ({ item_id: item.id, options: defaultOptions(item), delta: 1 })),
    });
  }
  function clear() {
    submit({ request_id: crypto.randomUUID(), clear: true });
  }
  function quantity(item: Item, options?: string[]) {
    return state.lines
      .filter(
        (l) =>
          l.item_id === item.id &&
          (!options || lineKey(l.item_id, l.options ?? []) === lineKey(item.id, options)),
      )
      .reduce((sum, l) => sum + l.quantity, 0);
  }
  return {
    state,
    connect,
    resume,
    change,
    bundle,
    clear,
    sync,
    quantity,
    dispose: () => channel?.close(),
  };
}
export type CampusCart = ReturnType<typeof createCart>;
export function provideCart() {
  const cart = createCart();
  setContext(KEY, cart);
  return cart;
}
export function useCart() {
  return getContext<CampusCart>(KEY);
}
