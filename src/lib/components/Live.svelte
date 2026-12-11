<script lang="ts">
  import { onMount } from 'svelte';
  import { refreshAll } from '$app/navigation';
  import { createClient } from '@supabase/supabase-js';
  let state = $state('Connecting');
  let connected = false,
    refreshing = false,
    again = false,
    disposed = false;
  let { refresh = () => refreshAll() }: { refresh?: () => Promise<unknown> } = $props();
  async function safeRefresh() {
    if (disposed) return;
    if (refreshing) {
      again = true;
      return;
    }
    refreshing = true;
    do {
      again = false;
      try {
        await refresh();
        if (!disposed) state = connected ? 'Live updates' : 'Updated snapshot · reconnecting';
      } catch {
        if (!disposed) state = 'Connection lost · last snapshot';
      }
    } while (again && !disposed && navigator.onLine);
    refreshing = false;
  }
  onMount(() => {
    disposed = false;
    let client: ReturnType<typeof createClient> | undefined;
    let poll: ReturnType<typeof setInterval>;
    let refreshToken: ReturnType<typeof setInterval>;
    async function connect() {
      try {
        const r = await fetch('/api/realtime');
        if (!r.ok) throw Error();
        const c = await r.json();
        if (disposed) return;
        client = createClient(c.url, c.key, {
          auth: { persistSession: false, autoRefreshToken: false },
        });
        await client.realtime.setAuth(c.token);
        client
          .channel(c.topic, { config: { private: true } })
          .on('broadcast', { event: 'changed' }, () => {
            void safeRefresh();
          })
          .subscribe((status) => {
            connected = status === 'SUBSCRIBED';
            state = connected ? 'Refreshing snapshot' : 'Reconnecting';
            if (status === 'SUBSCRIBED') void safeRefresh();
          });
        refreshToken = setInterval(
          async () => {
            try {
              const r = await fetch('/api/realtime');
              if (r.ok) {
                const next = await r.json();
                await client?.realtime.setAuth(next.token);
              }
            } catch {
              if (!disposed) state = 'Connection lost · last snapshot';
            }
          },
          10 * 60 * 1000,
        );
      } catch {
        state = 'Connection lost';
      }
    }
    void connect();
    poll = setInterval(() => {
      if (navigator.onLine) void safeRefresh();
      else state = 'Offline · last snapshot';
    }, 15000);
    return () => {
      disposed = true;
      clearInterval(poll);
      clearInterval(refreshToken);
      void client?.removeAllChannels();
    };
  });
</script>

<span class="live-label" role="status">{state}</span>
