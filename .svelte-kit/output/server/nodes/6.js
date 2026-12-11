import * as server from '../entries/pages/cart/_page.server.ts.js';

export const index = 6;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/cart/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/cart/+page.server.ts";
export const imports = ["_app/immutable/nodes/6.BN8G40ln.js","_app/immutable/chunks/CO1TJFrD.js","_app/immutable/chunks/C2kliZXv.js","_app/immutable/chunks/C9rkFKVv.js","_app/immutable/chunks/BXrcwEzT.js","_app/immutable/chunks/CQjgEH4D.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/c2HrKoS-.js","_app/immutable/chunks/FyV7RhNL.js"];
export const stylesheets = [];
export const fonts = [];
