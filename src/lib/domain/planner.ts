export type Resource = { id: string; parallel: number; walkIn: number; paused: boolean };
export type Task = { id: string; resource: string; minutes: number; after?: string[] };
export type Booking = { resource: string; minute: number; units: number };
export type Plan =
  | { ok: true; bookings: Booking[] }
  | { ok: false; reason: 'CLOSED' | 'PAUSED' | 'CAPACITY' | 'DEPENDENCY' };
/** Conservative backwards minute allocator. SQL independently revalidates all commitments. */
export function plan(
  tasks: Task[],
  resources: Resource[],
  existing: Booking[],
  now: number,
  pickup: number,
  channel: 'digital' | 'walkin' = 'digital',
): Plan {
  if (pickup <= now || pickup - now > 60) return { ok: false, reason: 'CLOSED' };
  const bookings: Booking[] = [];
  const starts = new Map<string, number>();
  const pending = [...tasks];
  const ordered: Task[] = [];
  const visited = new Set<string>();
  while (pending.length) {
    const idx = pending.findIndex((t) => (t.after ?? []).every((id) => visited.has(id)));
    if (idx < 0) return { ok: false, reason: 'DEPENDENCY' };
    const [t] = pending.splice(idx, 1);
    ordered.push(t);
    visited.add(t.id);
  }
  for (const task of ordered.reverse()) {
    const resource = resources.find((r) => r.id === task.resource);
    if (!resource || resource.paused) return { ok: false, reason: 'PAUSED' };
    const limit = resource.parallel - (channel === 'digital' ? resource.walkIn : 0);
    const successors = tasks
      .filter((t) => t.after?.includes(task.id))
      .map((t) => starts.get(t.id) ?? pickup);
    const deadline = Math.min(pickup, ...successors);
    let found = false;
    for (let end = deadline; end - task.minutes >= now; end--) {
      const candidate = Array.from({ length: task.minutes }, (_, i) => ({
        resource: task.resource,
        minute: end - task.minutes + i,
        units: 1,
      }));
      if (
        candidate.every(
          (b) =>
            existing
              .concat(bookings)
              .filter((x) => x.resource === b.resource && x.minute === b.minute)
              .reduce((s, x) => s + x.units, 0) +
              1 <=
            limit,
        )
      ) {
        bookings.push(...candidate);
        starts.set(task.id, end - task.minutes);
        found = true;
        break;
      }
    }
    if (!found) return { ok: false, reason: 'CAPACITY' };
  }
  return { ok: true, bookings };
}
export function budget(
  items: { id: string; price: number; stock: number; category: string }[],
  max: number,
) {
  const choices: { ids: string[]; total: number }[] = [];
  for (let a = 0; a < items.length; a++)
    for (let b = a + 1; b < items.length; b++) {
      const x = items[a],
        y = items[b];
      if (x.stock > 0 && y.stock > 0 && x.category !== y.category && x.price + y.price <= max)
        choices.push({ ids: [x.id, y.id], total: x.price + y.price });
    }
  return choices.sort((a, b) => b.total - a.total).slice(0, 6);
}
