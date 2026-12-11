import * as server from '../entries/pages/_layout.server.ts.js';

export const index = 0;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/_layout.svelte.js')).default;
export { server };
export const server_id = "src/routes/+layout.server.ts";
export const imports = ["_app/immutable/nodes/0.Bi3oXHt8.js","_app/immutable/chunks/CO1TJFrD.js","_app/immutable/chunks/CQjgEH4D.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/c2HrKoS-.js","_app/immutable/chunks/BLKQWuXF.js","_app/immutable/chunks/BXrcwEzT.js","_app/immutable/chunks/C9rkFKVv.js","_app/immutable/chunks/C2kliZXv.js","_app/immutable/chunks/O5CoPcuC.js","_app/immutable/chunks/D26e2Ove.js"];
export const stylesheets = ["_app/immutable/assets/0.D00LxMWT.css"];
export const fonts = [];
