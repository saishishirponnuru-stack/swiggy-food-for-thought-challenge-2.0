<script lang="ts">
  import '../lib/styles/app.css';
  import '../lib/styles/phase-ii.css';
  import { refreshAll } from '$app/navigation';
  import { page } from '$app/state';
  import { provideCart } from '#lib/cart.svelte.ts';
  import { money } from '#lib/domain/model.ts';
  import BrandMark from '#lib/components/BrandMark.svelte';
  import { onMount, untrack } from 'svelte';
  import {
    Home,
    Compass,
    ReceiptText,
    MapPin,
    UserRound,
    ShoppingBag,
    ChevronDown,
    Search,
  } from '@lucide/svelte';
  let { data, children } = $props();
  const cart = provideCart();
  let lastUser = untrack(() => data.user?.id ?? null);
  untrack(() =>
    cart.connect(
      data.role === 'student' ? (data.user?.id ?? null) : null,
      data.cartLines ?? [],
      data.cartVersion ?? 0,
    ),
  );
  $effect(() => {
    if (typeof localStorage !== 'undefined' && lastUser && lastUser !== data.user?.id) {
      try {
        localStorage.removeItem('campus-searches:' + lastUser);
        for (const key of Object.keys(sessionStorage))
          if (
            key.startsWith('campus-pass:' + lastUser + ':') ||
            key === 'campus-checkout:' + lastUser ||
            key === 'campus-cart-pending:' + lastUser
          )
            sessionStorage.removeItem(key);
      } catch {
        /* Browser storage is optional. */
      }
    }
    lastUser = data.user?.id ?? null;
    const user = data.role === 'student' ? (data.user?.id ?? null) : null,
      lines = data.cartLines ?? [],
      revision = data.cartVersion ?? 0;
    untrack(() => cart.connect(user, lines, revision));
  });
  const count = $derived(cart.state.lines.reduce((sum, line) => sum + line.quantity, 0));
  const subtotal = $derived(
    cart.state.lines.reduce((sum, line) => sum + line.price * line.quantity, 0),
  );
  onMount(() => {
    performance.mark('campus-interactive');
    cart.resume();
    const focus = () => void cart.sync();
    window.addEventListener('focus', focus);
    window.addEventListener('online', focus);
    return () => {
      window.removeEventListener('focus', focus);
      window.removeEventListener('online', focus);
      cart.dispose();
    };
  });
  $effect(() => {
    if (typeof sessionStorage !== 'undefined' && !data.user) {
      for (const key of Object.keys(sessionStorage))
        if (
          key.startsWith('campus-pass:') ||
          key.startsWith('campus-checkout:') ||
          key.startsWith('campus-cart-pending:')
        )
          sessionStorage.removeItem(key);
    }
  });
  // Routes with live order streams also pick up clock revisions. Other signed-in
  // screens need only a small clock read, not an unconditional route reload.
  $effect(() => {
    const revision = data.clock?.revision;
    if (!revision) return;
    let checking = false,
      disposed = false;
    async function checkClock() {
      if (checking || disposed || document.hidden || !navigator.onLine) return;
      checking = true;
      try {
        const response = await fetch('/api/clock', {
          cache: 'no-store',
          signal: AbortSignal.timeout(5000),
        });
        if (response.ok && (await response.json()).revision !== revision && !disposed)
          await refreshAll();
      } catch {
        /* Preserve the last snapshot while offline. */
      } finally {
        checking = false;
      }
    }
    const timer = setInterval(checkClock, 5000);
    document.addEventListener('visibilitychange', checkClock);
    return () => {
      disposed = true;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', checkClock);
    };
  });
  const ops = $derived(
    ['/partner', '/kitchen', '/pickup-terminal', '/display', '/control', '/twin'].some((p) =>
      page.url.pathname.startsWith(p),
    ),
  );
  const staff = $derived(!!data.role && data.role !== 'student');
  const workbench = $derived(
    data.role === 'kitchen'
      ? '/kitchen'
      : data.role === 'pickup'
        ? '/pickup-terminal'
        : data.role === 'display'
          ? '/display'
          : data.role === 'admin'
            ? '/control'
            : '/partner/orders',
  );
</script>

<svelte:head>
  <title>{data.neutral ? 'Campus Canteen' : 'Swiggy Campus'} · Less waiting. More break.</title
  ><meta
    name="description"
    content="A private campus pickup competition concept. Fictional menu, simulated payments."
  />
</svelte:head>
<a class="skip" href="#main">Skip to content</a>
<div class="concept">
  PRIVATE COMPETITION CONCEPT <span>
    · Fictional menu · No real payments
  </span>{#if data.clock?.simulated}<span>
      · Demo time {new Date(data.clock.now).toLocaleTimeString('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
      })}
    </span>{/if}
</div>
<header class="header">
  <a href="/" class="brand">
    <span class="campus-mark"><BrandMark /></span><span>
      {data.neutral ? 'Campus' : 'Swiggy'} <b>{data.neutral ? 'Canteen' : 'Campus'}</b>
    </span>
  </a><a href="/campus" class="location">
    <MapPin size={19} /><span>
      <strong>ANITS</strong><small>Campus canteen · model</small>
    </span><ChevronDown size={15} />
  </a>
  <nav aria-label="Main navigation">
    {#if !ops}<a class="header-search" href="/explore#menu">
        <Search size={18} />Search campus food
      </a>{/if}
    {#if ops}
      {#if ['manager', 'operator'].includes(data.role ?? '')}<a href="/partner/orders">
          Operations
        </a>{/if}
      {#if ['manager', 'kitchen', 'operator'].includes(data.role ?? '')}<a href="/kitchen">
          Kitchen
        </a>{/if}
      {#if ['manager', 'pickup', 'operator'].includes(data.role ?? '')}<a href="/pickup-terminal">
          Pickup
        </a>{/if}
      {#if ['admin', 'operator'].includes(data.role ?? '')}<a href="/control">
          Campus control
        </a>{/if}
      {#if data.role === 'display'}<a href="/display">Token board</a>{/if}
    {:else}<a class:active={page.url.pathname === '/'} href="/">Discover</a><a href="/explore">
        Explore
      </a>{#if !staff}<a href="/rewards" class="rewards-nav">Student Rewards</a>{/if}<a
        href={staff ? workbench : '/orders'}
      >
        {staff ? 'Workbench' : 'My orders'}
      </a>{/if}<a class="account" aria-label={data.user ? 'Account' : 'Sign in'} href="/profile">
      <UserRound size={20} /><span>{data.user ? 'Account' : 'Sign in'}</span>
    </a>{#if !staff}<a
        class="cart-nav"
        href="/cart"
        aria-label={count > 0 ? `Cart, ${count} items` : 'Cart'}
      >
        <ShoppingBag size={20} /><span>Cart</span>{#if count > 0}<b class="cart-badge">
            {count}
          </b>{/if}
      </a>{/if}
  </nav>
</header>
{#if data.role === 'operator' && page.url.pathname !== '/demo'}<details class="notice">
    <summary>Demo controls</summary><a href="/demo">Adjust campus time or select a scenario →</a>
  </details>{/if}
<main id="main">{@render children()}</main>
{#if count > 0 && !ops && !['/cart', '/checkout'].includes(page.url.pathname) && !page.url.pathname.startsWith('/orders/')}<a
    class="sticky-cart"
    aria-label="View cart"
    href="/cart"
  >
    <strong>
      <ShoppingBag size={21} />{count} item{count === 1 ? '' : 's'}
      <span class="cart-divider">|</span>
      {money(subtotal)}
    </strong><span>
      View cart <span aria-hidden="true">→</span>
    </span>
  </a>{/if}
{#if cart.state.message}<div class="cart-toast" role="alert">
    {cart.state.message}<button
      aria-label="Dismiss cart message"
      onclick={() => (cart.state.message = '')}
    >
      ×
    </button>
  </div>{/if}
{#if !ops}<nav class="bottom-nav" aria-label="Mobile navigation">
    {#each [{ href: '/', label: 'Home', icon: Home }, { href: '/explore', label: 'Explore', icon: Compass }, { href: staff ? workbench : '/orders', label: staff ? 'Workbench' : 'Orders', icon: ReceiptText }, { href: '/campus', label: 'Campus', icon: MapPin }, { href: '/profile', label: 'You', icon: UserRound }] as link (link.href)}<a
        href={link.href}
        class:active={page.url.pathname === link.href}
      >
        <link.icon size={21} /><span>{link.label}</span>
      </a>{/each}
  </nav>{/if}
