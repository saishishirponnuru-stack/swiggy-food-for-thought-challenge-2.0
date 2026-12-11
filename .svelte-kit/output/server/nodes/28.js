import * as server from '../entries/pages/twin/_page.server.ts.js';

export const index = 28;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/twin/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/twin/+page.server.ts";
export const imports = ["_app/immutable/nodes/28.D2jrYi07.js","_app/immutable/chunks/CO1TJFrD.js"];
export const stylesheets = [];
export const fonts = [];
