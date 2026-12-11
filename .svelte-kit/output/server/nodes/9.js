import * as server from '../entries/pages/control/economics/_page.server.ts.js';

export const index = 9;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/control/economics/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/control/economics/+page.server.ts";
export const imports = ["_app/immutable/nodes/9.Zs1TAx8a.js","_app/immutable/chunks/CO1TJFrD.js","_app/immutable/chunks/C2kliZXv.js"];
export const stylesheets = [];
export const fonts = [];
