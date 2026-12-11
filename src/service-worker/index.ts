import { immutable, assets } from '$app/manifest';
import { version } from '$app/env';
import { self } from '$app/service-worker';
const cacheName = `campus-static-${version}`;
const paths = assets.map((x) => '/' + x.path).filter((p) => /\.(svg|png|woff2|css)$/.test(p));
const onDemand = new Set(immutable.map((x) => '/' + x.path));
self.addEventListener('install', (event) =>
  event.waitUntil(caches.open(cacheName).then((c) => c.addAll(paths))),
);
self.addEventListener('activate', (event) =>
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('campus-static-') && k !== cacheName)
            .map((k) => caches.delete(k)),
        ),
      ),
  ),
);
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (
    event.request.method === 'GET' &&
    url.origin === self.location.origin &&
    (paths.includes(url.pathname) || onDemand.has(url.pathname))
  )
    event.respondWith(
      caches.open(cacheName).then(async (c) => {
        const cached = await c.match(event.request);
        if (cached) return cached;
        const response = await fetch(event.request);
        if (response.ok) await c.put(event.request, response.clone());
        return response;
      }),
    );
});
