import * as server from '../entries/pages/_page.server.ts.js';

export const index = 2;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/+page.server.ts";
export const imports = ["_app/immutable/nodes/2.eFbCi5L7.js","_app/immutable/chunks/CO1TJFrD.js","_app/immutable/chunks/C8AcU8gg.js","_app/immutable/chunks/c2HrKoS-.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/O5CoPcuC.js","_app/immutable/chunks/BLKQWuXF.js","_app/immutable/chunks/elQG3GEB.js","_app/immutable/chunks/C9rkFKVv.js","_app/immutable/chunks/BSzBjvzI.js","_app/immutable/chunks/C2kliZXv.js","_app/immutable/chunks/FyV7RhNL.js","_app/immutable/chunks/CQjgEH4D.js","_app/immutable/chunks/BXrcwEzT.js","_app/immutable/chunks/D26e2Ove.js"];
export const stylesheets = [];
export const fonts = [];
