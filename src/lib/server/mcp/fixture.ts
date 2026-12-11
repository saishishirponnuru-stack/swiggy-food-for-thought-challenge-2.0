import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
/** Independent local fixture; never uses Swiggy-originated data or branding attribution. */
export function fixtureServer() {
  const server = new McpServer({ name: 'campus-independent-food-fixture', version: '1.0.0' });
  server.registerTool(
    'search_restaurants',
    {
      description: 'Independent local fixture matching the documented read-only discovery schema.',
      inputSchema: {
        query: z.string().min(1).max(100),
        latitude: z.number().optional(),
        longitude: z.number().optional(),
        addressId: z.string().optional(),
        offset: z.number().optional(),
      },
    },
    async ({ query }) => {
      const restaurants = [
        {
          id: 'fixture-city-kitchen',
          name: 'Illustrative City Kitchen',
          cuisines: ['Andhra', 'South Indian'],
          areaName: 'Fictional locality',
          availabilityStatus: 'OPEN',
        },
      ].filter(
        (r) =>
          query.toLowerCase() === 'food' ||
          r.cuisines.join(' ').toLowerCase().includes(query.toLowerCase()) ||
          r.name.toLowerCase().includes(query.toLowerCase()),
      );
      return {
        content: [{ type: 'text', text: 'Local fixture only. No live restaurant data.' }],
        structuredContent: {
          success: true,
          data: {
            restaurants,
            dishes: [],
            query,
            hasMore: false,
            totalRestaurants: restaurants.length,
          },
        },
      };
    },
  );
  return server;
}
