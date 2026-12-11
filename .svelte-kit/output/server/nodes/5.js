

export const index = 5;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/campus/map/_page.svelte.js')).default;
export const imports = ["_app/immutable/nodes/5.BwHSC6ek.js","_app/immutable/chunks/CO1TJFrD.js"];
export const stylesheets = [];
export const fonts = [];
