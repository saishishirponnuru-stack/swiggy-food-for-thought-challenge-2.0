import * as server from '../entries/pages/food/quickpick/_page.server.ts.js';

export const index = 16;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/food/quickpick/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/food/quickpick/+page.server.ts";
export const imports = ["_app/immutable/nodes/16.ti4Eyb9I.js","_app/immutable/chunks/CO1TJFrD.js","_app/immutable/chunks/BSzBjvzI.js","_app/immutable/chunks/c2HrKoS-.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/BLKQWuXF.js","_app/immutable/chunks/C2kliZXv.js","_app/immutable/chunks/C9rkFKVv.js","_app/immutable/chunks/FyV7RhNL.js","_app/immutable/chunks/CQjgEH4D.js","_app/immutable/chunks/BXrcwEzT.js"];
export const stylesheets = [];
export const fonts = [];
