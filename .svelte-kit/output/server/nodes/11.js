import * as server from '../entries/pages/demo/start/_page.server.ts.js';

export const index = 11;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/demo/start/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/demo/start/+page.server.ts";
export const imports = ["_app/immutable/nodes/11.ClekRPjN.js","_app/immutable/chunks/CO1TJFrD.js"];
export const stylesheets = [];
export const fonts = [];
