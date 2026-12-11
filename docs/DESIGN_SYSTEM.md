# Phase II design system

Private fictional competition concept. This record describes the implemented interface, not an official Swiggy identity. The [Phase II specification](./PHASE_II_SPEC.md) supplements the [master](./MASTER_SPEC.md).

## Identity and assets

An original collection-pin, bowl and cutlery mark replaces the initial letter icon. The same geometry appears in the header, [vector mark](../static/brand/mark.svg), [wordmark](../static/brand/wordmark.svg), favicon and rasterized 192/512px PWA icons. It is not a traced Swiggy logo. The neutral identity setting remains available.

Manrope is served locally with system fallbacks. Lucide supplies interface icons. Forty-eight distinct generated dish photographs, each visually inspected and exported at 480/960px, replace illustrated food cards. Responsive sources, lazy card loading and an eagerly prioritized hero control transfer. [Provenance](./ASSET_PROVENANCE.md) records exact prompts, origins, hashes and sizes. Photographs never establish an actual campus menu, ingredients or serving size.

## Visual rules

| Element | Implemented rule |
|---|---|
| Primary action | Burnt orange `#c83f00`, white text, visible keyboard focus |
| Identity accent | Bright orange `#ff5200`; restricted to the mark and accents |
| Commerce confirmation | Green `#137f43` cart bar and quantity controls; not used as a fabricated availability guarantee |
| Text / dividers | `#202124`, muted `#686868`, pale gray borders; light surfaces |
| Typography | 16px base; compact bold dish titles; hero up to 4.35rem; operational tokens substantially larger |
| Shape | 8–24px corners; restrained shadows; food cards use an editorial image/copy hierarchy rather than dashboard panels |
| Spacing | Primarily 4px increments; 16–30px content gaps, 20–40px section padding |
| Food | Consistent 4:3 image windows, visible dietary mark, actual price, options affordance and synchronized ADD/stepper |
| Feedback | Immediate quantity feedback, persistent inline failures, server-confirmed order status; no repeating success banners after every ADD |
| Empty state | Explain the actual constraint and offer a relevant next action; no decorative disabled feature promises |

## Responsive behavior

The consumer content container is 1280px, increasing to 1440px on wide displays. Food grids move through two, three, four and five columns. The compact hero, purpose cards, category rail and simplified header preserve the consumer hierarchy on phones. Five mobile destinations remain familiar; the cart bar sits above navigation and respects safe-area insets. Main content reserves room below fixed controls.

Detail images use intrinsic automatic height; options are not pushed below an accidental fixed-height crop. Cart lines wrap, checkout stacks, operational tables scroll, and pickup has a dedicated bright full-screen pass. The TV board favors large public tokens and removes personal details.

Responsive verification targets: 360, 390, 430, 768, 1024, 1280, 1440 and 1920px. Actual outcomes and inspected captures belong in [Phase II QA](./PHASE_II_QA.md).

## Interaction and accessibility

Native controls retain labels and keyboard operation. Icon-only account/cart actions have accessible names; quantities announce changes. Focus indicators and a skip link remain available. Buttons generally target 44px height; compact quantity buttons remain within an accessible commerce group. Reduced-motion preferences disable decorative transitions and animation. Twin playback is explicitly user controlled.

The information strip wraps instead of creating a keyboard-inaccessible scroll region. The dark display uses a lighter live-status color. Generated photos have dish-specific alternatives; purely decorative icons are hidden from assistive technology. Axe checks support, but do not replace, actual screenshot and keyboard inspection.

## Product language

Student language emphasizes food, breaks, collection and transparent benefits. Technical details appear only when they explain a decision: a cart does not reserve stock; a collection estimate can change; a reward benefit has limits; a replacement pass revokes the old one. Private demo and simulation disclosures remain visible. Operations and analysis screens deliberately describe their assumptions and audit consequences.

The collection drawing is an illustrative process guide, never a measured map. Twin outputs are computed simulations, never measured campus improvement. Rewards are auditable fictional credits, never an entitlement to official Swiggy benefits.
