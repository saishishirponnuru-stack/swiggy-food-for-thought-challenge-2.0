# Asset provenance

Phase II's current food photography, prompts, source files, hashes/dimensions and derivatives are documented in [ASSET_PROVENANCE](./ASSET_PROVENANCE.md). Current identity is the original collection-pin/bowl/cutlery mark with SVG/PNG derivatives; the older letterform description below is historical. The legacy vectors remain as fallback, not the main food catalogue imagery. [Design system](./DESIGN_SYSTEM.md).

- `static/food/*.svg`: original vector food illustrations authored for this project with the deterministic generator in `scripts/assets.mjs`. Dosa/pesarattu, meals, idli, fried rice, samosa, chai and lime drink are illustrative artwork, not photographs or a claim of actual canteen dishes. No ANITS/Swiggy photos, marks or menu imagery were copied.
- `static/icon.svg` and 192/512 PNG derivatives: original independent letterform icon. PNGs rasterize the same vector. They do not reproduce the Swiggy logo.
- `static/fonts/manrope-latin-*-normal.woff2`: Manrope distributed through the pinned `@fontsource/manrope` package, SIL Open Font License. License copied to `static/fonts/OFL.txt`. Fonts are served locally; system fallback covers Indian-script glyphs.
- UI icons: pinned `@lucide/svelte`, ISC license in the dependency. Tree-shaken imports; no official brand assets.
- All layout/CSS and schematic SVG are original. No remote image hotlinks, fake ratings, invented discounts or office stock photos.

The restrained text wordmark is a private competition concept; it does not imply authorization. `NEUTRAL_IDENTITY=true` switches app/manifest to Campus Canteen. Real institutional/brand imagery requires separate rights before use.
