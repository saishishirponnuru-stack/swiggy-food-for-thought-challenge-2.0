import * as server from '../entries/pages/partner/_section_/_page.server.ts.js';

export const index = 22;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/partner/_section_/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/partner/[section]/+page.server.ts";
export const imports = ["_app/immutable/nodes/22.CZgfQNR0.js","_app/immutable/chunks/Dl_DZoUm.js","_app/immutable/chunks/CO1TJFrD.js","_app/immutable/chunks/C9rkFKVv.js","_app/immutable/chunks/DOQdMIgp.js","_app/immutable/chunks/c2HrKoS-.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/CQjgEH4D.js","_app/immutable/chunks/C2kliZXv.js","_app/immutable/chunks/BZ3hGzal.js","_app/immutable/chunks/C-ZVQwIE.js","_app/immutable/chunks/DLOeItvU.js","_app/immutable/chunks/BLKQWuXF.js","_app/immutable/chunks/elQG3GEB.js","_app/immutable/chunks/DUTjbZNf.js"];
export const stylesheets = [];
export const fonts = [];
