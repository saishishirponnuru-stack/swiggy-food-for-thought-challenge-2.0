import { fixtureServer } from '#lib/server/mcp/fixture.ts';
import { requireUser } from '#lib/server/api.ts';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { error } from '@sveltejs/kit';
export async function POST({ locals, request, url }) {
  requireUser(locals);
  const origin = request.headers.get('origin');
  if (origin && origin !== url.origin) error(403, 'Origin rejected.');
  const server = fixtureServer(),
    transport = new WebStandardStreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
    });
  await server.connect(transport);
  const response = await transport.handleRequest(request);
  const content = await response.arrayBuffer();
  await server.close();
  return new Response(content, { status: response.status, headers: response.headers });
}
export function GET() {
  return new Response('Stateless fixture uses POST.', { status: 405, headers: { Allow: 'POST' } });
}
