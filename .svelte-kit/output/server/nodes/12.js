import * as server from '../entries/pages/display/_page.server.ts.js';

export const index = 12;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/display/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/display/+page.server.ts";
export const imports = ["_app/immutable/nodes/12.bw9Fy6p2.js","_app/immutable/chunks/CO1TJFrD.js","_app/immutable/chunks/DLOeItvU.js","_app/immutable/chunks/CQjgEH4D.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/c2HrKoS-.js"];
export const stylesheets = [];
export const fonts = [];
