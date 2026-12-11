import { requireUser } from '#lib/server/api.ts';
import { searchProvider } from '#lib/server/mcp/provider.ts';
export async function load(event) {
  const query = (event.url.searchParams.get('query') ?? '').trim().slice(0, 100);
  if (!query) return { fixture: null, providerError: null, query };
  requireUser(event.locals);
  try {
    return {
      fixture: await searchProvider({
        provider: 'fixture',
        query,
        fixtureURL: new URL('/api/mcp-fixture', event.url),
        fetcher: event.fetch,
      }),
      providerError: null,
      query,
    };
  } catch (e) {
    return { fixture: null, providerError: (e as Error).message, query };
  }
}
