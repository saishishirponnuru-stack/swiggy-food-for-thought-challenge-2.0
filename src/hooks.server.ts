import { createServerClient } from '@supabase/ssr';
import { config } from '#lib/server/config.ts';
import type { Handle } from '@sveltejs/kit/hooks';
export const handle: Handle = async ({ event, resolve }) => {
  const started = performance.now();
  let calls = 0,
    upstream = 0;
  const c = config();
  event.locals.supabase = createServerClient(c.url, c.key, {
    global: {
      fetch: async (input, init) => {
        const start = performance.now();
        calls++;
        try {
          return await fetch(input, init);
        } finally {
          upstream += performance.now() - start;
        }
      },
    },
    cookies: {
      getAll: () => event.cookies.getAll(),
      setAll: (values) =>
        values.forEach(({ name, value, options }) =>
          event.cookies.set(name, value, {
            ...options,
            path: '/',
            sameSite: 'lax',
            httpOnly: true,
            secure: event.url.protocol === 'https:',
          }),
        ),
    },
  });
  const {
    data: { user },
  } = await event.locals.supabase.auth.getUser();
  event.locals.user = user;
  event.locals.role = null;
  event.locals.vendor = null;
  if (user) {
    const { data } = await event.locals.supabase
      .from('memberships')
      .select('role,vendor_id')
      .eq('user_id', user.id)
      .single();
    if (data) {
      event.locals.role = data.role;
      event.locals.vendor = data.vendor_id;
    }
  }
  const response = await resolve(event, {
    filterSerializedResponseHeaders: (name) => name === 'content-range',
  });
  response.headers.set(
    'Server-Timing',
    `app;dur=${(performance.now() - started).toFixed(1)}, upstream;dur=${upstream.toFixed(1)};desc="${calls} local service calls"`,
  );
  response.headers.set('Cache-Control', 'private, no-store');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'same-origin');
  response.headers.set('Permissions-Policy', 'camera=(self), microphone=(), geolocation=()');
  response.headers.set('X-Frame-Options', 'DENY');
  return response;
};
