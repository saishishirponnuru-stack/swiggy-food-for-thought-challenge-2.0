

export const index = 4;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/campus/_page.svelte.js')).default;
export const imports = ["_app/immutable/nodes/4.DQnxu4-D.js","_app/immutable/chunks/CO1TJFrD.js"];
export const stylesheets = [];
export const fonts = [];
