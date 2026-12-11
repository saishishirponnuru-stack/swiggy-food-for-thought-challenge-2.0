import * as server from '../entries/pages/orders/_id_/pickup/_page.server.ts.js';

export const index = 21;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/orders/_id_/pickup/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/orders/[id]/pickup/+page.server.ts";
export const imports = ["_app/immutable/nodes/21.CF7b9m7S.js","_app/immutable/chunks/Dl_DZoUm.js","_app/immutable/chunks/CO1TJFrD.js","_app/immutable/chunks/DOQdMIgp.js","_app/immutable/chunks/C2kliZXv.js","_app/immutable/chunks/DLOeItvU.js","_app/immutable/chunks/CQjgEH4D.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/c2HrKoS-.js","_app/immutable/chunks/BmqjpTT6.js"];
export const stylesheets = [];
export const fonts = [];
