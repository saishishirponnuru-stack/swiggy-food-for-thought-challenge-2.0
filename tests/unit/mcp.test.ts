import { it, expect } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { fixtureServer } from '../../src/lib/server/mcp/fixture.ts';
import { searchProvider } from '../../src/lib/server/mcp/provider.ts';
it('MCP initialize, tools/list and read-only tools/call complete using the official SDK', async () => {
  const server = fixtureServer();
  const client = new Client({ name: 'fixture-contract-test', version: '1.0.0' });
  const [a, b] = InMemoryTransport.createLinkedPair();
  await server.connect(a);
  await client.connect(b);
  expect(client.getServerVersion()?.name).toBe('campus-independent-food-fixture');
  const list = await client.listTools();
  expect(list.tools.map((t) => t.name)).toEqual(['search_restaurants']);
  const result = await client.callTool({
    name: 'search_restaurants',
    arguments: { query: 'food' },
  });
  expect(result.structuredContent).toMatchObject({
    success: true,
    data: { query: 'food', restaurants: [{ id: 'fixture-city-kitchen' }] },
  });
  const blocked = await client.callTool({ name: 'place_food_order', arguments: {} });
  expect(blocked.isError).toBe(true);
  await client.close();
  await server.close();
});
it('authorized adapter never silently falls back when credentials are missing', async () => {
  await expect(searchProvider({ provider: 'authorized', query: 'food' })).rejects.toThrow(
    'AUTHORIZED_ACCESS_REQUIRED',
  );
});
