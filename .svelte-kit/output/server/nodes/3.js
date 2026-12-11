import * as server from '../entries/pages/beyond-campus/_page.server.ts.js';

export const index = 3;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/beyond-campus/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/beyond-campus/+page.server.ts";
export const imports = ["_app/immutable/nodes/3.CoWFB5Yw.js","_app/immutable/chunks/CO1TJFrD.js"];
export const stylesheets = [];
export const fonts = [];
