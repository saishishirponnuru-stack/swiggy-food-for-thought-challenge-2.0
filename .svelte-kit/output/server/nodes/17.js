import * as server from '../entries/pages/kitchen/_page.server.ts.js';

export const index = 17;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/kitchen/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/kitchen/+page.server.ts";
export const imports = ["_app/immutable/nodes/17.T5NmROXm.js","_app/immutable/chunks/CO1TJFrD.js","_app/immutable/chunks/C-ZVQwIE.js","_app/immutable/chunks/C2kliZXv.js","_app/immutable/chunks/DOQdMIgp.js","_app/immutable/chunks/CQjgEH4D.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/c2HrKoS-.js","_app/immutable/chunks/DLOeItvU.js"];
export const stylesheets = [];
export const fonts = [];
