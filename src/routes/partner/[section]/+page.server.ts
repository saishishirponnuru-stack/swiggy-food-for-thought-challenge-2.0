import { error } from '@sveltejs/kit';
import { operations } from '#lib/server/operations.ts';
import { rpc } from '#lib/server/api.ts';
export async function load({ locals, params }) {
  if (
    ![
      'orders',
      'pos',
      'menu',
      'stock',
      'capacity',
      'drops',
      'rewards',
      'business',
      'settings',
    ].includes(params.section)
  )
    error(404, 'Workbench not found.');
  const [data, capacity] = await Promise.all([
    operations(locals),
    params.section === 'capacity' ? rpc(locals, 'capacity_summary') : Promise.resolve([]),
  ]);
  return { ...data, capacity, section: params.section };
}
