import * as server from '../entries/pages/orders/_page.server.ts.js';

export const index = 19;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/orders/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/orders/+page.server.ts";
export const imports = ["_app/immutable/nodes/19.BDI4ZJra.js","_app/immutable/chunks/CO1TJFrD.js","_app/immutable/chunks/C2kliZXv.js","_app/immutable/chunks/C9rkFKVv.js","_app/immutable/chunks/DLOeItvU.js","_app/immutable/chunks/CQjgEH4D.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/c2HrKoS-.js"];
export const stylesheets = ["_app/immutable/assets/19.D84prEXm.css"];
export const fonts = [];
