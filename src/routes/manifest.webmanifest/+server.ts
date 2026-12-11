import { NEUTRAL_IDENTITY } from '$app/env/private';
export function GET() {
  return Response.json(
    {
      name: NEUTRAL_IDENTITY
        ? 'Campus Canteen · Private Concept'
        : 'Swiggy Campus · Private Concept',
      short_name: 'Campus',
      start_url: '/',
      display: 'standalone',
      background_color: '#ffffff',
      theme_color: '#c83f00',
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      ],
    },
    { headers: { 'Content-Type': 'application/manifest+json' } },
  );
}
