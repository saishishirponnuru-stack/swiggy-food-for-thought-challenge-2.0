import * as server from '../entries/pages/pickup-terminal/_page.server.ts.js';

export const index = 23;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/pickup-terminal/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/pickup-terminal/+page.server.ts";
export const imports = ["_app/immutable/nodes/23.CbgcQ7CW.js","_app/immutable/chunks/CO1TJFrD.js","_app/immutable/chunks/BLKQWuXF.js","_app/immutable/chunks/c2HrKoS-.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/DOQdMIgp.js","_app/immutable/chunks/DUTjbZNf.js"];
export const stylesheets = [];
export const fonts = [];
