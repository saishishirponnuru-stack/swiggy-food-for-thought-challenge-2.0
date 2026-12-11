# SWIGGY CAMPUS
# PHASE II — PRODUCT TRANSFORMATION, FUNCTIONAL COMPLETION
# AND COMMERCIAL EXPERIENCE ENGINEERING

You are continuing development of an existing application,
Swiggy Campus, built for the Swiggy Food for Thought
Challenge 2.0.

Act as a coordinated senior product engineering team
consisting of:

- Principal product designer
- Consumer commerce UX specialist
- Brand identity designer
- Senior SvelteKit engineer
- PostgreSQL and Supabase architect
- Commerce platform engineer
- Food-service operations specialist
- Accessibility engineer
- Security engineer
- Performance engineer
- QA automation engineer
- Product manager
- Business analyst

The application already has a substantial functional
foundation. This phase is NOT a greenfield rebuild.

The objective is to transform the current application into
a commercially polished, functional, responsive,
competition-ready consumer and operational product.

It should feel like a carefully engineered extension of
a mature Indian food-commerce ecosystem, not a student
project, generic AI dashboard, landing-page template,
or CRUD demonstration.

========================================================
1. EXISTING PROJECT AND NON-NEGOTIABLE CONSTRAINTS
========================================================

Workspace:

C:\Users\saish\SwiggyCampus

Existing architecture:

- Svelte 5
- SvelteKit
- TypeScript
- Supabase
- PostgreSQL
- Local Docker infrastructure
- Handcrafted CSS
- Supabase Realtime
- PWA
- Node adapter
- Playwright
- Vitest

Preserve the existing technology stack.

Do not migrate to React, Next.js, FastAPI, Firebase,
Streamlit, or another architecture.

Do not rebuild the application from scratch.

Do not unnecessarily introduce heavy UI libraries,
animation frameworks, external AI dependencies,
or generic dashboard component templates.

Existing local services:

Application:
http://127.0.0.1:5173/

Supabase API:
http://127.0.0.1:56321/

PostgreSQL:
127.0.0.1:56322

Existing database and demo accounts must be preserved.

Previously reported retained data:

- 63 orders
- 11 accounts
- 11 applied migrations
- 125 stock-ledger entries

Treat these numbers as the previous restoration baseline,
not a requirement that current counts remain identical
after legitimate user activity.

Do not reset the database.
Do not delete Docker volumes.
Do not overwrite existing user data.
Do not expose any service publicly.
Do not deploy to the internet.
Do not migrate to cloud services.
Do not publish the repository.
Do not contact Swiggy or ANITS automatically.
Do not disclose project materials externally.

The project is a private competition concept.

Preserve clear identification of its unofficial,
demonstration-only status.

Do not imply official endorsement, live payment
capabilities, or verified field results where none exist.

========================================================
2. READ AND UNDERSTAND THE ENTIRE EXISTING SYSTEM
========================================================

Before modifying application code, inspect:

AGENTS.md
README.md
package.json
docs/MASTER_SPEC.md
docs/STATUS.md
docs/IMPLEMENTATION_REPORT.md
docs/ARCHITECTURE.md
docs/DATA_MODEL.md
docs/DECISIONS.md
docs/BUILD_PLAN.md
docs/QA.md
docs/DEMO_GUIDE.md
docs/MCP_SETUP.md
docs/SOURCES.md
docs/PHASE_II_ENVIRONMENT.md
docs/research/
docs/qa/

Inspect all:

- Routes
- Layouts
- Components
- Stylesheets
- Server actions
- API endpoints
- Database functions
- Migrations
- RLS policies
- Realtime subscriptions
- Seed scripts
- Business-clock implementation
- Inventory model
- Checkout transactions
- Payment simulation
- Pickup credential handling
- Existing rewards implementation, if any
- Simulation engine
- Test suites
- Asset generation pipeline
- Merchant management capabilities

Understand the original master specification fully.

Create:

docs/PHASE_II_AUDIT.md
docs/PHASE_II_PLAN.md
docs/PHASE_II_ACCEPTANCE.md

Create a route inventory and feature matrix.

Classify features as:

COMPLETE
PARTIAL
BROKEN
MISSING
EXTERNAL_DEPENDENCY
NOT_APPLICABLE

Do not mark a feature complete merely because a
button, page, placeholder or database table exists.

Inspect the application with actual browser screenshots
where possible.

If interactive browser tooling is unavailable, use
Playwright with local Chromium for screenshot capture,
DOM inspection, interaction testing and visual evaluation.

Do not block implementation solely because a
user-visible browser tab cannot be opened.

========================================================
3. OBSERVED USER FEEDBACK AND KNOWN DEFECTS
========================================================

The owner has manually inspected the student experience.

The following issues were observed:

1. The current logo is a generic orange icon with a C.
   It does not establish a convincing food-commerce
   or campus-oriented brand identity.

2. Food imagery consists largely of flat illustrations.
   It looks artificial, repetitive and unappetizing.

3. Food cards continue showing ADD + after adding items.

4. Product quantities are not communicated consistently
   directly on all relevant food cards.

5. The floating View Cart control looks generic.

6. Large inline add-to-cart confirmation messages
   interrupt the shopping experience.

7. QuickPick returned no feasible food for a
   60-minute time window with a ₹1,000 budget.

8. Budget Builder returns some combinations but is
   too simplistic and needs functional verification
   and a much better recommendation experience.

9. Campus Together displays the raw internal error:

   GROUP_WINDOW_RANGE

10. A generated 16-character invitation code was
    rejected by the join form's browser validation.

11. Campus Drops has an unengaging empty state.

12. The current campus map is extremely basic.

13. Order tracking works but resembles a plain
    administrative receipt rather than a polished
    consumer order-tracking experience.

14. Many pages have excessive whitespace,
    unnecessarily large headings, technical copy,
    plain forms and repetitive presentation.

15. Only a small demonstration food catalogue exists.

16. The current design does not adequately communicate
    the sophistication of BreakSync and the underlying
    commerce and operations infrastructure.

The owner confirmed that QR generation works.

A generic QR scanner displaying an opaque token is
not inherently a defect.

Do not weaken pickup security merely to make a QR
payload human-readable.

Investigate all observed issues, including their actual
root causes, before declaring them resolved.

========================================================
4. PRODUCT NORTH STAR
========================================================

Swiggy Campus is NOT merely a campus food-ordering site.

It solves the specific problem of many students
requiring food during the same short academic breaks.

Core proposition:

Order ahead.
Collect during your break.
Spend less time waiting.
Make campus food more accessible and affordable.

The product must communicate four major advantages:

STUDENTS:
Convenient, affordable and predictable food collection.

CANTEEN OPERATORS:
Demand visibility, organized preparation and unified
online and walk-in operations.

INSTITUTIONS:
Better-managed food-service congestion and measurable
operational insights.

SWIGGY:
A potential campus commerce channel with student
engagement, Student Rewards integration and a
repeatable deployment model.

BreakSync is the primary differentiator.

Do not obscure BreakSync behind decorative features.

Every major product decision should improve:

- Convenience
- Affordability
- Predictability
- Operational efficiency
- Trust
- Accessibility
- Merchant adoption
- Business sustainability

========================================================
5. VISUAL IDENTITY AND BRAND SYSTEM
========================================================

Completely reconsider the current logo.

Create an original, professionally designed,
Swiggy-inspired Campus concept identity.

Explore visual directions combining:

- Food commerce
- Location or collection
- Campus connectivity
- Movement
- A short academic break

The logo should be instantly recognizable,
compact, energetic and appropriate for a consumer app.

If official brand assets are supplied or their use is
explicitly permitted for the competition, follow the
applicable brand requirements.

Otherwise, use an original concept mark.

Do not scrape copyrighted brand assets blindly.
Do not imply an official Swiggy product launch.

Create matching:

- Primary wordmark
- Compact mobile mark
- Favicon
- PWA application icon
- Monochrome version
- Loading-state treatment
- Role-specific product wordmarks

Establish a documented design system:

- Brand orange
- Accessible darker orange for text and actions
- Positive green for food/cart states
- Neutral white and off-white surfaces
- Strong charcoal typography
- Meaningful semantic colors
- Consistent spacing scale
- Border radius scale
- Elevation scale
- Iconography system
- Typography hierarchy
- Interaction-state tokens
- Focus-state tokens
- Motion tokens

Use typography that resembles modern Indian
consumer-commerce design.

Review the currently installed Manrope font and retain
or refine it based on actual visual suitability.

Avoid introducing fonts with uncertain licensing.

Avoid:

- Purple-blue AI gradients
- Excessive glassmorphism
- Glowing cards
- Generic AI illustrations
- Dashboard-style decorative metrics on student pages
- Excessive rounded containers
- Oversized headings on routine utility pages
- Large stretches of unexplained whitespace
- Random emoji as product icons
- Uniform card grids for every experience
- Unnecessary badges and marketing filler

Design each experience according to its purpose.

Student commerce should be warm, energetic and appetizing.

Merchant operations should be efficient and practical.

Kitchen Live should resemble a professional kitchen
display system.

Pickup Terminal should be optimized for speed.

Campus Twin should resemble a genuine interactive
operational simulation.

Create:

docs/DESIGN_SYSTEM.md

========================================================
6. REALISTIC FOOD PHOTOGRAPHY SYSTEM
========================================================

Replace the current flat food illustrations with
high-quality, realistic, appetizing food imagery.

This is a mandatory deliverable.

Do not simply apply filters to the existing
illustrations or generate more flat vector food cards.

Use appropriately licensed photography, original
photography, or genuinely photorealistic generated
demonstration assets where available.

Food images should accurately correspond to the
food they represent.

Examples:

Masala dosa:
Golden crispy dosa with potato filling,
sambar and chutneys.

Pesarattu:
Authentic green gram dosa with appropriate accompaniments.

Idli:
Steamed South Indian idlis with sambar and chutney.

Andhra meals:
Realistic Andhra-style thali.

Fried rice:
Distinct rice texture and fresh vegetables.

Samosa:
Golden, crispy triangular samosas.

Tea:
Realistic Indian chai.

Lime soda:
Chilled lime drink with appropriate glass presentation.

Ensure food assets have:

- Consistent aspect ratios
- Natural lighting
- Realistic textures
- Appropriate backgrounds
- Accurate dish representation
- Good mobile crops
- Clear food-focused composition
- No text or unwanted watermarks

Do not reuse the same image for unrelated items.

Use responsive image sizes and WebP or AVIF where
appropriate.

Generate thumbnails and larger detail images.

Keep necessary images locally stored so the core demo
does not depend on third-party image availability.

Avoid huge image downloads.

Use lazy loading below the fold.

Provide meaningful alt text.

Do not fabricate licensing information.

If a dish image is generated or illustrative,
record that provenance.

Do not present demonstration photography as verified
photographs of actual ANITS canteen dishes.

Provide concise catalogue-level disclosure rather than
visually disruptive labels on every card, while still
making image provenance accessible where appropriate.

Create or update:

docs/ASSETS.md
docs/ASSET_PROVENANCE.md

Track:

- Asset filename
- Associated food item
- Source
- License or generation method
- Verification status
- Image dimensions
- Optimization status

If image acquisition or generation is unavailable,
document that blocker explicitly rather than replacing
the assets with misleading placeholders.

========================================================
7. EXPAND THE DEMONSTRATION FOOD CATALOGUE
========================================================

Expand the demonstration catalogue to approximately
40–60 credible campus canteen items.

This is demonstration data, not a verified ANITS menu.

Do not overwrite existing catalogue records.

Use additive, idempotent migrations or import tooling.

Suggested categories:

SOUTH INDIAN BREAKFAST

- Plain dosa
- Masala dosa
- Onion dosa
- Idli
- Idli and vada
- Medu vada
- Pesarattu
- Onion pesarattu
- Upma
- Poori
- Pongal
- Uttapam

MEALS AND LUNCH

- Andhra vegetarian meals
- Mini meals
- Chapati and curry
- Lemon rice
- Tomato rice
- Curd rice
- Sambar rice
- Vegetable pulao

RICE AND QUICK MEALS

- Vegetable fried rice
- Egg fried rice
- Vegetable noodles
- Egg noodles
- Vegetable biryani
- Egg biryani
- Other plausible demonstration items

SNACKS

- Samosa
- Onion samosa
- Mirchi bajji
- Pakoda
- Bread pakoda
- Cutlet
- Punugulu
- Sandwich
- Vegetable roll

BEVERAGES

- Ginger chai
- Regular tea
- Coffee
- Fresh lime soda
- Buttermilk
- Lemon juice
- Packaged water

COMBINATIONS

- Breakfast combinations
- Snack and beverage combinations
- Affordable lunch combinations

Use realistic demonstration prices suitable for
a subsidized campus-canteen model.

Do not claim prices are actual ANITS prices.

Every item requires meaningful metadata:

- Name
- Short description
- Category
- Vegetarian/non-vegetarian/egg classification
- Price in paise
- Image
- Preparation requirements
- Preparation station
- Availability schedule
- Stock and inventory model
- Active/inactive status
- Applicable variants
- Applicable customizations
- Dietary and allergen information where known

Do not invent confirmed allergen-free claims.

Unknown information must remain unknown.

Allow merchants to manage these fields.

Create a clean import template for subsequently
importing the verified ANITS menu.

========================================================
8. STUDENT APPLICATION SHELL
========================================================

Redesign the student application shell.

DESKTOP HEADER:

- Brand identity
- Current campus
- Campus availability
- Food search
- Student Rewards
- Orders
- Account
- Cart with quantity badge

Use a clean, recognizable consumer-commerce structure.

Keep important controls discoverable.

MOBILE EXPERIENCE:

Create a native-app-like mobile navigation structure.

Suggested destinations:

- Home
- Explore
- Orders
- Account

Make Student Rewards easy to discover.

Use a persistent cart bar above bottom navigation
when appropriate.

Respect safe-area insets.

Avoid placing essential controls behind a hamburger menu.

Make the header and navigation responsive to
screen width and content.

Preserve role-specific navigation for operational users.

Do not expose privileged controls to students.

========================================================
9. HOMEPAGE TRANSFORMATION
========================================================

Redesign the student homepage as a genuine,
dynamic food-discovery experience.

Do not use a generic marketing landing page.

Suggested structure:

A. CAMPUS CONTEXT

- Campus name
- Canteen opening or availability state
- Relevant next collection opportunity
- Current break context where configured

B. SIGNATURE HERO

Retain the successful central message:

Less waiting.
More break.

Use premium realistic food photography and a
carefully composed visual treatment.

Primary action:

Find food for my break

Secondary action:

Explore menu

Adapt hero content to availability and time of day.

C. BREAKSYNC EXPERIENCE

Present relevant information about available
collection opportunities.

Allow quick access to a valid break window.

Do not show fictional capacity as live truth.

D. FEATURE DISCOVERY

Redesign the existing plain rectangular links into
purposeful, distinct food-commerce feature modules.

- QuickPick
- Budget Builder
- Campus Drops
- Campus Together

Use unique visual treatments, relevant icons,
realistic food imagery and concise copy.

E. FOOD CATEGORIES

Create a visually appealing category selector.

Examples:

- Breakfast
- Meals
- Snacks
- Rice
- Beverages
- Under ₹50

Category selection should work immediately
and integrate with the menu.

F. STUDENT REWARDS

Provide a meaningful, prominent student-benefits
experience.

G. BREAK-FRIENDLY RECOMMENDATIONS

Only suggest foods supported by current stock,
merchant availability and relevant capacity.

H. AFFORDABLE FOOD COLLECTIONS

Examples:

- Under ₹30
- Under ₹50
- Under ₹100

Derive these from actual catalogue prices.

I. CAMPUS FAVOURITES

Only use actual order data for popularity labels.

If insufficient data exists, label recommendations
as curated suggestions instead of fabricated popularity.

J. TODAY'S SPECIALS AND DROPS

Use merchant-configured products and campaigns.

K. ORDER AGAIN

Show eligible previous orders for authenticated users.

L. FULL MENU

Searchable, filterable catalogue.

M. ABOUT THE CAMPUS

A concise campus information section.

Do not force every section to appear when its data
is unavailable.

Build coherent empty states and conditional rendering.

Do not fabricate stock, popularity, discounts,
wait-time savings or user activity.

========================================================
10. FOOD DISCOVERY AND SEARCH
========================================================

Rework the food discovery experience.

Implement effective search across:

- Food names
- Categories
- Descriptions
- Relevant keywords
- Common dish aliases

Support sensible typo tolerance without an AI API.

Examples:

dosa
dosai
samosa
chai
tea

Implement:

- Debounced search
- Responsive filtering
- Recent searches
- Clear search action
- Category filtering
- Price filtering
- Vegetarian filtering
- Egg/non-vegetarian filtering where applicable
- Available-now filtering
- Suitable-for-next-break filtering
- Sorting
- Clear no-results guidance

Avoid cluttered filter panels.

Use mobile filter bottom sheets where appropriate.

Persist user-selected preferences appropriately.

Search must remain usable on low-end devices.

========================================================
11. FOOD CARD ENGINE AND QUANTITY CONTROLS
========================================================

Create a reusable, high-quality commerce card system.

Food cards should include:

- Realistic food image
- Dish name
- Relevant dietary marker
- Price
- Concise description where useful
- Relevant availability information
- Quantity control
- Customization indicator when applicable

The ADD control must become a genuine quantity stepper.

State examples:

Quantity 0:

ADD +

Quantity 1:

-  1  +

Quantity 2:

-  2  +

Quantity 3:

-  3  +

When quantity returns to zero, restore ADD.

The quantity must synchronize across:

- Homepage
- Explore
- Vendor menu
- Search results
- Food details
- QuickPick
- Budget Builder
- Recommendations
- Reorder
- Cart

This is a mandatory acceptance requirement.

Use the existing authenticated cart as the
authoritative server-backed cart.

Create a coherent Svelte shared cart state mechanism.

Use optimistic interaction feedback where safe.

Reconcile with canonical server responses.

Handle:

- Rapid clicks
- Concurrent quantity changes
- Out-of-order responses
- Failed updates
- Duplicate requests
- Network interruptions
- Navigation during updates
- Session expiration
- Multiple browser tabs
- Stock changes
- Item removal

Do not allow negative quantities.

Respect server-enforced quantity and stock limits.

Do not claim that adding to a cart reserves stock
unless the server actually creates such a reservation.

Use accessible increment/decrement labels,
keyboard support and appropriately sized targets.

Provide immediate visual feedback.

Avoid disruptive success banners that push the
entire page downward.

For configurable products, display quantities
according to the actual configured cart-line model.

Do not silently merge incompatible customizations.

========================================================
12. FOOD DETAIL EXPERIENCE AND CUSTOMIZATIONS
========================================================

Complete the previously deferred product variants
and customization work.

Provide a polished food-detail modal or route.

On mobile, prefer an accessible bottom sheet or
appropriate full-screen presentation.

Include:

- Large food image
- Name
- Description
- Price
- Dietary information
- Relevant allergen information
- Availability
- Portion options
- Applicable add-ons
- Applicable customization groups
- Quantity
- Add/update cart action

Examples of configurable choices:

- Regular or large portion
- Extra chutney
- Extra sambar
- Additional accompaniment
- Applicable beverage selection
- Sugar preference for supported beverages

Do not add irrelevant customizations to every product.

Merchant-defined rules must determine:

- Required groups
- Optional groups
- Minimum selections
- Maximum selections
- Price adjustments
- Inventory effects
- Preparation-time effects
- Disabled options

Validate customizations server-side.

Store a stable snapshot of selected options and
prices within confirmed order records.

Ensure modified catalogue prices do not alter
historical order totals.

Extend kitchen tasks and POS receipts to include
necessary customization information.

Use additive schema migrations.

Preserve historical orders.

========================================================
13. CART EXPERIENCE TRANSFORMATION
========================================================

Replace the current generic floating View Cart button.

Create a persistent commerce cart bar.

DESKTOP:

An attractive, compact cart bar aligned to the
application's content structure.

Display:

- Total quantity
- Current subtotal
- View cart action
- Relevant collection context when available

MOBILE:

A full-width or appropriately inset sticky bottom
cart bar positioned above bottom navigation.

Respect device safe areas.

Animate the bar when the first item is added.

Update quantity and price immediately.

Hide it when the cart is empty.

Ensure it never obscures necessary page controls.

Keep the header cart badge synchronized.

CART PAGE:

Redesign as a polished checkout preparation experience.

Include:

- Food thumbnails
- Food names
- Selected options
- Quantity steppers
- Line totals
- Merchant/canteen information
- Applicable availability notices
- Clear cart action with confirmation
- Relevant add-on suggestions
- Student Rewards redemption
- Bill details
- Pickup collection information
- Primary checkout action

The bill summary should remain conveniently accessible.

All monetary values must use accurate paise-based
calculation.

No fabricated fees, tax amounts, discounts or savings.

Recalculate pricing server-side.

Do not allow client-side price manipulation.

Handle expired or unavailable cart items gracefully.

========================================================
14. BREAKSYNC: MAKE THE CORE INNOVATION VISIBLE
========================================================

Review the complete BreakSync scheduling architecture.

Preserve the existing transactional protections.

Make BreakSync understandable to a student
without exposing unnecessary technical terminology.

Create an intuitive pickup-window selection experience.

Examples of displayed concepts:

- Earliest available collection
- Fits your next break
- Available collection windows
- Busy period
- Limited capacity
- Later collection options

Only display states supported by actual scheduler data.

Review:

- Operating hours
- Preparation station capacity
- Packing capacity
- Collection capacity
- Existing reservations
- Walk-in allocation
- Stock constraints
- Reservation expiration
- Cancellation handling
- Collection grace periods
- Business-clock behavior
- Timezone conversion
- Date boundaries

Show unavailable slots as unavailable.

Never allow the frontend to manufacture capacity.

Never weaken transactional checkout admission.

If a selected slot becomes unavailable, offer
the nearest genuine alternatives.

Support configured campus break schedules.

Where appropriate, allow students to configure
their class/break preferences.

A student should be able to answer:

Can I get this food before my next class?

without needing to understand the scheduler internals.

========================================================
15. QUICKPICK — ROOT-CAUSE INVESTIGATION AND REDESIGN
========================================================

The existing QuickPick returned:

No feasible bite in that window.

For:

Time available: 60 minutes
Budget: ₹1,000

Investigate this specific scenario.

Potential factors include:

- Demo clock around 08:21 AM
- Canteen opening hours
- Server business date
- Asia/Kolkata timezone
- Operating-day configuration
- Preparation lead times
- Stock
- Station capacity
- Existing reservations
- Incorrect filtering
- Pickup-window calculation
- Boundary conditions

Do not assume the result is necessarily a bug.

Determine and document the exact cause.

Create reproducible test scenarios.

Test:

- Before opening
- Immediately after opening
- During normal operation
- During peak demand
- Near closing
- Closed day
- Sold-out items
- Available stock but no collection capacity
- Collection capacity but no preparation capacity
- High budget
- Low budget
- Invalid budget
- Different time windows

Redesign QuickPick.

Time selector:

10 min
15 min
20 min
30 min
45 min
60 min
Custom where supported

Budget selector:

₹30
₹50
₹80
₹100
Custom

Provide optional food preferences.

Display relevant recommendations with:

- Image
- Price
- Collection window
- Appropriate preparation information
- Quantity or add action

Rank based on feasibility and relevance.

If no match exists, provide a useful reason.

Examples:

The canteen opens at 9:00 AM.
Your break ends before the earliest available collection.

All collection windows in this period are full.

Try a longer break or another available time.

Never replace an accurate empty result with fake food
availability merely to make the demo look populated.

Add a repeatable, explicitly fictional demo scenario
where valid QuickPick results can be demonstrated.

========================================================
16. BUDGET BUILDER 2.0
========================================================

Investigate the current Budget Builder behavior.

Observed screenshots show successful combinations
at ₹40, ₹50 and ₹70, so do not describe the whole
feature as nonfunctional without evidence.

Improve the underlying recommendation engine and UI.

Support:

- Single-item recommendations
- Sensible two-item combinations
- Sensible three-item combinations
- Configured merchant combos
- Student dietary preferences
- Stock-aware filtering
- Relevant pickup feasibility
- Budget limits
- Appropriate meal suitability

Quick budget selectors:

₹20
₹30
₹40
₹50
₹60
₹80
₹100
₹150
Custom

Suggested preference modes:

- Quick snack
- Breakfast
- Filling meal
- Meal and drink
- Best within budget

Use deterministic optimization rather than requiring
an external LLM.

Introduce meaningful ranking based on:

- Budget compliance
- Meal composition
- Relevant category combination
- User preferences
- Stock
- Preparation feasibility
- Pickup feasibility
- Variety

Do not optimize solely for spending as close to the
maximum budget as possible.

Avoid nonsensical or redundant food combinations.

Do not describe a combination as discounted unless
a real configured discount applies.

Clearly display:

- Included items
- Total price
- Remaining budget where useful
- Pickup feasibility
- Add combination action

When adding a combination, add all associated
items coherently and safely.

Prevent partial cart corruption if any component
becomes unavailable.

Synchronize product quantities across the application.

Test budgets with no possible items,
one item, multiple combinations, exact-budget matches
and changing availability.

========================================================
17. CAMPUS TOGETHER — FIX INVITATIONS COMPLETELY
========================================================

This is a mandatory bug-fix workstream.

Observed issue A:

GROUP_WINDOW_RANGE

Observed issue B:

A generated 16-character invitation code was rejected
by the join form's validation pattern.

Investigate actual root causes in:

- Database functions
- Code generation
- Server validation
- HTML input pattern
- Client-side validation
- Case normalization
- Whitespace handling
- Date parsing
- Business-clock conversion
- Local timezone conversion
- Expiration logic
- Route handling

Create a single authoritative invitation-code format.

Generation and validation must agree.

Do not silently break existing valid invitations.

Where necessary, provide backward-compatible handling
or an explicit migration strategy.

Avoid unnecessarily weakening code entropy.

Normalize supported user input safely.

Make copying and pasting a generated invitation
work without modification.

Replace raw internal error codes with helpful,
human-readable messages.

Redesign group creation.

Offer server-generated valid preferred collection
options rather than forcing manual date calculation.

Examples:

Next available
In 30 minutes
Morning break
Lunch break
Choose another valid time

Only show configured, valid options.

Create a proper group experience:

- Group invitation card
- Copy invitation code
- Copy private join link
- Share action through supported native APIs
- Invitation expiry
- Participant count
- Group collection preference
- Personal order status
- Leave group
- Appropriate host controls

Optional group QR may encode a private join URL.

Do not confuse group QR with pickup QR.

Group participation must not reserve food or capacity
unless an explicit server-backed reservation exists.

Friends retain separate carts and separate payments.

Preserve private order contents and payment information.

Test using independent student accounts.

Mandatory browser scenario:

Student A creates group.
Student A copies invitation.
Student B opens or pastes invitation.
Student B successfully joins.
Both sessions reflect the correct membership.
Both students order independently.
Group privacy remains intact.
Expired and invalid codes are handled correctly.

========================================================
18. CAMPUS DROPS
========================================================

Transform Campus Drops into an attractive,
limited-time campus food experience.

Support:

- Active drops
- Upcoming drops
- Scheduled release times
- Real available portions
- Valid collection windows
- Merchant-managed prices
- Reminder preferences
- Sold-out state
- Cancelled state
- Completed state
- Drop history where useful

Use countdowns based on the server business clock.

Never fabricate urgency, scarcity or remaining stock.

Design distinctive campaign cards with food imagery.

Examples of fictional scenarios:

Morning breakfast batch
Evening snack special
Limited lunch special

These must be configured through legitimate
demonstration data and merchant controls.

Do not make the frontend pretend a drop exists.

Ensure drop reservations share the appropriate
stock and capacity protections with regular ordering.

Preserve walk-in allocation.

Preserve cancellation and refund integrity.

========================================================
19. STUDENT REWARDS — CORE COMPETITION REQUIREMENT
========================================================

Student Rewards is mandatory for the competition.

Review the original competition specification and
existing implementation.

Ensure Student Rewards becomes a prominent,
meaningful product experience.

Clearly distinguish:

A. Official Swiggy Student Rewards benefits and
   integrations that are actually verified or authorized.

B. Proposed Campus Rewards mechanics that are
   implemented for this competition concept.

Never invent official Swiggy API capabilities,
membership benefits or existing commercial terms.

Create a coherent Student Rewards hub.

Possible proposed campus mechanics:

- Eligible meal benefits
- Student-specific affordability offers
- Campus rewards balance
- Rewards earning
- Rewards redemption
- Merchant-sponsored campaigns
- Transparent rewards history

Implement a real simulated rewards ledger.

Use append-only or otherwise auditable
transaction semantics.

Rewards must not be decorative balances.

Account for:

- Earning eligibility
- Redemption eligibility
- Available balance
- Redemption limits
- Order cancellation
- Refunds
- Duplicate payment events
- Duplicate redemption attempts
- Campaign validity
- Campaign funding limits where applicable

Prevent negative balances.

Prevent client-side balance manipulation.

Tie rewards transactions to the appropriate
order and campaign records.

Allow authorized operators to configure demo campaigns.

Show applicable rewards within:

- Homepage
- Student Rewards hub
- Food discovery where appropriate
- Cart
- Checkout
- Order history
- Account

Use a sustainable model documented in the
business economics module.

Do not claim a real discount or real monetary value
outside the simulated competition environment.

========================================================
20. CHECKOUT AND DEMO PAYMENT
========================================================

Redesign the checkout experience.

Prefer a clear, compact, guided flow:

1. Review food
2. Choose collection window
3. Apply eligible benefits
4. Confirm bill
5. Complete demo payment
6. View confirmed order

Avoid unnecessary steps.

Preserve existing:

- Atomic checkout admission
- Stock verification
- Capacity verification
- Signed demo payment events
- Reservation expiry
- Idempotency
- Refund logic
- Order ownership
- Walk-in protections

Do not collect real card information,
UPI credentials or financial secrets.

Clearly identify payment simulation.

Improve:

- Loading states
- Payment success presentation
- Failure recovery
- Reservation countdown if appropriate
- Retry behavior
- Slot replacement
- Stock-change handling
- Duplicate-submission prevention

Do not display payment success before the server
confirms the corresponding state.

Ensure checkout remains correct under concurrency.

========================================================
21. ORDER TRACKING AND PICKUP PASS
========================================================

Redesign the order details and tracking interface.

Current order tracking works but is visually basic.

Create a polished consumer order-tracking experience.

Prominent information:

- Order status
- Relevant order number or public token
- Estimated or confirmed collection window
- Pickup counter
- Live status
- Progress timeline

Use actual backend state transitions.

Example user-facing states:

Order confirmed
Accepted
Preparing
Ready for pickup
Collected

Include failure, cancellation, expiration and
refund states where applicable.

Do not fabricate progress animation disconnected
from actual backend state.

Improve order history:

- Active orders
- Past orders
- Cancelled orders
- Reorder action
- Receipts
- Relevant support entry points

Provide an easily accessible private pickup pass.

When the order becomes ready, emphasize:

- QR code
- Manual pickup code
- Counter name
- Collection instructions

Provide a full-screen mobile pickup-pass presentation.

Ensure QR contrast and quiet zone remain scannable.

Preserve:

- Private opaque credentials
- Ownership checks
- Single-use handover
- Expiry
- Revocation
- Wrong-vendor rejection
- Duplicate-scan rejection

Do not expose customer information through
public display tokens or QR payloads.

A generic QR scanner returning an opaque value
is acceptable.

The authorized Pickup Terminal must correctly
interpret and validate that value.

Review whether pickup credentials should be displayed
before the order is ready under the existing rules.

Maintain server-side restrictions regardless
of frontend visibility.

========================================================
22. PERSONALIZATION AND ACCOUNT EXPERIENCE
========================================================

Improve the student account area.

Support appropriate existing and new preferences:

- Campus information
- Dietary preferences
- Favourite foods
- Recent orders
- One-tap reorder
- Student Rewards
- Break preferences
- Notification preferences
- Appearance and accessibility settings where useful
- Help and support
- Sign out

Do not collect unnecessary personal information.

Do not require access to college credentials
for the fictional demonstration.

Clearly distinguish demo accounts from any
future production eligibility mechanism.

Implement favourite foods persistently where appropriate.

Reordering must revalidate:

- Current product availability
- Current price
- Current customizations
- Current stock
- Relevant capacity

Do not silently recreate unavailable historical items.

========================================================
23. NOTIFICATIONS
========================================================

Implement a coherent in-app notification experience.

Relevant events:

- Order accepted
- Preparation started
- Ready for pickup
- Order collected
- Order cancelled
- Refund status
- Group membership updates
- Drop reminders
- Applicable rewards activity

Use actual backend events and permitted Realtime channels.

Do not expose notifications belonging to another user.

Provide:

- Unread indicator
- Notification list
- Mark as read
- Relevant action or navigation

Browser notifications may be offered where supported
and explicitly authorized.

Do not request notification permissions on first load
without meaningful context.

Do not promise push delivery if the service
does not actually support it.

========================================================
24. CAMPUS INFORMATION AND COLLECTION GUIDE
========================================================

Redesign the campus information page.

Preserve verified institutional facts and their sources.

Official ANITS cafeteria reference:

https://www.anits.edu.in/cafe.php

Do not treat demonstration assumptions as
verified institutional facts.

Replace the overly basic collection schematic
with a polished visual collection guide.

Potential elements:

- Entrance
- Pickup counter
- Walk-in billing
- Seating
- Kitchen/staff-only area
- Suggested collection path
- Legend
- Zoom or focus controls where useful

Use original vector or SVG design where appropriate.

The current layout is not a measured campus floor plan.

Until verified field data is supplied, retain a clear
illustrative-layout disclosure.

Do not provide fabricated physical navigation
or inaccessible walking instructions.

Make the guide useful during an order pickup.

========================================================
25. CAMPUS PARTNER — MERCHANT EXPERIENCE
========================================================

Audit and substantially improve Campus Partner.

This must feel like a professional canteen
merchant application, not a generic analytics dashboard.

Design around merchant workflows:

- Incoming orders
- Today's preparation demand
- Menu management
- Inventory management
- Availability
- Capacity configuration
- Walk-in POS
- Campus Drops
- Rewards campaigns
- Issue resolution
- Operational summaries

Create meaningful role-specific navigation.

A compact sidebar or rail is acceptable for
dense operational tools when justified by usability.

Do not impose the same generic sidebar layout
across every product surface.

Menu management should support:

- Add/edit food
- Price editing
- Food image management
- Category assignment
- Stock
- Available hours
- Preparation stations
- Preparation configuration
- Variants
- Add-ons
- Activation/deactivation
- CSV preview and import
- Validation feedback

Preserve transactional integrity.

Prevent unsafe capacity reductions that invalidate
already committed orders.

Clearly display committed versus available capacity.

Provide understandable stock adjustments and
an audit trail.

Do not allow destructive deletion of products
that would corrupt historical orders.

========================================================
26. KITCHEN LIVE
========================================================

Transform Kitchen Live into a professional
kitchen display system.

Design for:

- Fast scanning
- High information clarity
- Touch interaction
- Distance readability
- Minimal distraction
- Rush-hour operations

Provide purpose-built order/task cards.

Display:

- Order token
- Required food items
- Quantities
- Relevant customizations
- Preparation station
- Due collection window
- Actual task status
- Applicable timing information

Support legitimate existing actions:

- Accept
- Start preparation
- Complete task
- Mark appropriate readiness state

Only enable actions permitted by the backend.

Consider station-focused and queue-focused views.

Highlight late or at-risk work using actual time
and commitment data.

Do not use fabricated countdowns.

Preserve:

- Task completion requirements
- Order-state transitions
- Role restrictions
- Realtime updates
- Reconnect behavior

Support operational visibility when the connection
is interrupted.

Do not falsely show stale data as live.

========================================================
27. WALK-IN POS
========================================================

Improve the existing POS into a credible
high-speed campus billing terminal.

Use a distinct operational layout.

Suggested structure:

- Search/category controls
- Fast product grid
- Current bill
- Quantity controls
- Applicable customization choices
- Stock indicators
- Order total
- Payment simulation
- Receipt action

Support touch and keyboard workflows.

Preserve protected walk-in allocation.

Online and walk-in orders must share the
appropriate inventory and operational constraints.

Do not create a disconnected inventory model.

Preserve printable receipts.

Keep private pickup credentials protected.

Clearly label simulated payments.

Test rapid item entry and repeated actions.

========================================================
28. PICKUP TERMINAL
========================================================

Improve the authorized pickup terminal.

Design it for extremely fast repeated use.

Provide:

- Camera scanner
- Manual code entry
- Scanner status
- Permission guidance
- Valid order result
- Invalid credential result
- Already collected result
- Wrong-counter/vendor result
- Not-ready result
- Expired result

Translate internal errors into operator-friendly text.

Preserve existing camera-denied fallback.

Provide clear confirmation feedback.

Prevent accidental duplicate collection.

Require proper authorization.

Do not turn the terminal into an unauthenticated
public order-information lookup service.

Ensure a generic scanner's opaque pickup token
can be handled correctly by the authorized terminal
where that token format is supported.

Physical camera verification must be documented
separately from simulated browser tests.

========================================================
29. CAMPUS DISPLAY
========================================================

Redesign the public display as a credible
canteen queue and pickup information board.

Use large, high-contrast typography.

Suggested information:

- Preparing
- Ready for collection
- Public order tokens
- Counter guidance
- Connection status where necessary

Optimize for:

- Large displays
- Full-screen use
- Distance readability
- Realtime changes
- Long-running sessions

Do not expose:

- Student names
- Email addresses
- Private order contents
- Private pickup codes
- Payment information

Preserve public-token uniqueness.

Clearly identify stale information during connection
loss and recover when connectivity returns.

========================================================
30. CAMPUS CONTROL
========================================================

Improve the institutional administration experience.

Review existing controls and deferred functionality.

Support meaningful operational management:

- Canteen schedules
- Break schedules
- Collection counters
- Operational capacity
- Campus configurations
- Authorized roles
- Merchant configuration
- Demand summaries
- Service-quality indicators
- Issue review
- Rewards oversight where applicable

Use purpose-built controls and coherent
administrative navigation.

Show real operational data separately from
simulated scenarios.

Do not invent actual campus performance measurements.

Add appropriate validation, permission checks,
auditability and confirmation for consequential actions.

========================================================
31. CAMPUS TWIN — SIGNATURE DEMONSTRATION
========================================================

Preserve and improve the existing chronological
event-based simulation engine.

Do not regress to the earlier flawed scheduling model
that artificially reserved future pickup resources
and biased the comparison.

Campus Twin should be a compelling demonstration
of the business problem and proposed solution.

Create a distinctive, interactive visual experience.

Allow users to compare:

Traditional walk-in model

versus

BreakSync-enabled model

Use synchronized scenario inputs and comparable assumptions.

Potential configurable parameters:

- Student arrival demand
- Break duration
- Preparation resources
- Billing resources
- Packing resources
- Collection counters
- Adoption rate
- Menu mix
- Service-time distributions
- Walk-in allocation

Use deterministic seeded scenarios where appropriate.

Provide:

- Play
- Pause
- Restart
- Speed controls
- Scenario presets
- Clear scenario parameters
- Comparison views
- Queue evolution
- Throughput
- Waiting-time distributions
- Unserved demand
- Utilization
- Relevant operational trade-offs

Use actual simulation results.

Do not hardcode favorable numbers.

Clearly distinguish:

Measured field inputs
Assumed demonstration inputs
Simulation outputs
Verified pilot results

A simulation result is not proof that the actual
ANITS canteen will achieve the same outcome.

Provide meaningful visualization rather than
a collection of generic KPI cards.

Keep the simulation performant.

Use workers where beneficial.

Preserve deterministic tests and invariants.

========================================================
32. BUSINESS ECONOMICS
========================================================

Improve the existing economics experience.

Demonstrate the commercial logic of Swiggy Campus.

Potential adjustable assumptions:

- Addressable student population
- Ordering adoption
- Orders per active student
- Average order value
- Operating days
- Merchant margin assumptions
- Platform revenue assumptions
- Rewards cost
- Payment-processing assumptions
- Operational expenses
- Onboarding costs
- Support costs

Keep all assumptions explicit and editable.

Separate:

Merchant revenue
Merchant contribution
Platform revenue
Rewards funding
Operational costs
Contribution margin

Avoid double counting.

Provide base, conservative and optimistic scenarios
where meaningful.

Do not present speculative assumptions as actual
Swiggy commercial terms.

Show how student affordability and merchant
sustainability can coexist.

Include sensitivity analysis.

Ensure financial calculations are internally consistent.

Update relevant tests and documentation.

========================================================
33. SWIGGY MCP AND BEYOND CAMPUS
========================================================

Review the existing MCP provider and local fixture.

Official live access currently requires appropriate
authorization and configuration.

Preserve the fixture-based local development path.

Verify current official Swiggy MCP documentation when
needed before making integration claims.

Do not invent endpoints, tools or authentication methods.

Do not use credentials without authorization.

Do not automatically initiate external access requests.

Clearly distinguish provider modes:

- Local fixture
- Configured but unavailable
- Authorized live integration
- Not configured

Integrate the Beyond Campus experience coherently
with the student product.

Use MCP only where relevant and supported.

Do not make the core campus-ordering experience depend
on unavailable external infrastructure.

Do not claim live integration until a genuine
authorized provider call is verified.

Maintain contract tests.

Document exactly what remains necessary for a
real Swiggy MCP integration.

========================================================
34. DEMO OPERATOR AND REPEATABLE COMPETITION SCENARIOS
========================================================

Improve the existing demo operator controls.

The competition demonstration must not depend
on accidental current database state.

Create explicitly fictional, repeatable scenarios:

- Normal breakfast
- Peak lunch break
- Busy collection window
- Low-budget student
- Campus Together group
- Active Campus Drop
- Student Rewards redemption
- Walk-in and online competition for capacity
- Order preparation and pickup
- Campus Twin comparison

Allow authorized operators to configure relevant
business-clock and scenario state.

Do not alter the business clock invisibly.

Keep the demo clock accessible and understandable.

Ensure all features use the same authoritative
business date and time.

Do not reset the entire database merely to
start a demonstration scenario.

Use isolated scenario data, controlled additive
fixtures or other non-destructive mechanisms.

Document scenario preparation.

No fabricated screenshots, fake analytics,
or pre-scripted status updates disconnected
from backend behavior.

========================================================
35. PRODUCT COPY AND INFORMATION DESIGN
========================================================

Perform a full application copy audit.

Remove generic promotional filler and unnecessary
implementation-oriented descriptions.

Examples:

"Find feasible bites"
becomes:
"Find my food"

"A simple bill."
becomes:
"Bill details"

"Computed pairs across different categories"
becomes:
"Meal combinations within your budget"

"GROUP_WINDOW_RANGE"
becomes a contextual human-readable message.

"Single-item collection windows compatible with
the next part of your day"
becomes:
"Find food you can collect before class"

Use direct, natural and concise consumer language.

Retain strong brand copy where it adds value.

Do not make every page use a two-line marketing slogan.

Utility pages should have practical headings.

Preserve important disclosures about:

- Private competition concept
- Fictional catalogue
- Illustrative imagery
- Simulated payments
- Unverified campus layout
- Privacy
- Consent
- External integration limitations

Consolidate repetitive disclosures intelligently.

Do not remove them to make the prototype look
like an officially launched product.

Translate internal technical errors through a
centralized error-message strategy.

Avoid exposing:

- Database codes
- Stack traces
- Internal identifiers
- Raw exceptions
- Developer terminology

Maintain detailed diagnostics in appropriate
server logs.

========================================================
36. RESPONSIVE DESIGN
========================================================

Treat mobile as a primary product experience.

Test at minimum:

360px
390px
430px
768px
1024px
1280px
1440px
1920px

Also test browser zoom and larger text settings.

Requirements:

- No unintended horizontal scrolling
- Legible typography
- Accessible touch targets
- Responsive food imagery
- Appropriate grid/list transitions
- Usable modals and bottom sheets
- Safe-area handling
- Stable cart bar
- Responsive navigation
- Sticky controls that do not obscure content
- Correct keyboard behavior

Do not simply shrink the desktop design.

Operational interfaces should be appropriately
responsive to their intended devices.

Kitchen and pickup experiences should support
tablet and touchscreen use.

Public display should support large screens.

========================================================
37. ANIMATION AND MICRO-INTERACTIONS
========================================================

Add purposeful, restrained motion.

Use Svelte-native transitions and performant
CSS animations where appropriate.

Examples:

- ADD to quantity stepper
- Quantity updates
- Cart-bar entrance/exit
- Food card hover
- Category selection
- Search/filter updates
- Food detail presentation
- Checkout steps
- Payment confirmation
- Order readiness
- Group join confirmation
- Reward application

Use skeletons matched to actual content layout.

Avoid fake loading delays.

Avoid heavy animations that interfere with
fast ordering.

Avoid unnecessary 3D effects.

Respect prefers-reduced-motion.

Maintain accessible focus and semantic behavior.

Ensure motion does not cause layout instability.

========================================================
38. ACCESSIBILITY
========================================================

Apply accessibility across all experiences.

Requirements:

- Semantic HTML
- Meaningful headings
- Accessible form labels
- Keyboard navigation
- Visible focus
- Appropriate dialog focus management
- Escape-to-close where appropriate
- Screen-reader announcements
- Accessible quantity controls
- Meaningful image alt text
- Sufficient color contrast
- Reduced-motion support
- Accessible error messages
- Non-color-only status communication

Run axe checks on representative routes.

Do not treat a passing homepage accessibility check
as proof that the entire application is accessible.

Test modal and mobile navigation behavior.

========================================================
39. PERFORMANCE
========================================================

Preserve and improve the current efficient architecture.

Previous recorded local homepage measurement:

Approximately 54 KB encoded JavaScript.
Approximately 210 ms DOMContentLoaded.

Treat these as historical local measurements,
not guaranteed production performance.

The richer photography experience must remain efficient.

Optimize:

- Responsive images
- Image compression
- Lazy loading
- Route code splitting
- Minimal client-side dependencies
- Efficient reactive state
- Server loading
- Database queries
- Realtime subscriptions
- Search responsiveness
- Avoidance of redundant requests

Measure actual performance before and after.

Use controlled, documented test conditions.

Record:

- JavaScript transfer
- Image transfer
- Total page transfer
- DOMContentLoaded
- Relevant rendering metrics
- Layout stability
- Interaction responsiveness

Do not fabricate Lighthouse or Web Vitals scores.

Avoid weakening functionality merely to improve
a synthetic metric.

========================================================
40. SECURITY AND DATA INTEGRITY
========================================================

Preserve and strengthen existing protections.

Review all added or modified:

- Database tables
- RPC functions
- Server actions
- API routes
- RLS policies
- Storage or image management
- Realtime channels
- Rewards ledger
- Customization logic
- Cart synchronization
- Group invitations
- Merchant actions

Mandatory safeguards:

- Tenant isolation
- Role isolation
- Order ownership
- Server-authoritative prices
- Server-authoritative stock
- Server-authoritative capacity
- Idempotent payment handling
- Transactional inventory
- Safe rewards redemption
- Private pickup credentials
- Secure session handling
- Input validation

Prevent:

- Duplicate order creation
- Double rewards spending
- Unauthorized merchant changes
- Cross-campus data access
- Cross-account order access
- Client-side price manipulation
- Negative inventory
- Overbooked collection windows
- Replayed payment events
- Unauthorized pickup
- Credential leakage

Do not log secrets.

Do not expose service-role credentials in browser code.

Run appropriate Supabase security and performance
advisors.

Document any unresolved warnings.

========================================================
41. DATABASE MIGRATIONS AND SAFE IMPLEMENTATION
========================================================

Use additive, reviewed database migrations.

Preserve existing records and historical order snapshots.

Before applying significant migrations:

- Inspect current schema
- Review dependencies
- Create an appropriate local recovery checkpoint
  without exposing secrets
- Identify compatibility risks
- Define the migration verification procedure

Do not use destructive resets.

Do not run test suites against unintended databases.

Use dedicated test fixtures or isolated test data.

Avoid deleting user-created records.

Ensure test data cleanup is scoped and safe.

Regenerate database types where appropriate.

Retain migration history.

========================================================
42. TESTING AND REGRESSION REQUIREMENTS
========================================================

All previous meaningful regression tests must
continue to pass.

The earlier reported baseline includes:

18 unit/contract tests
36 database integration tests
14 browser scenarios

Verify actual current tests and counts.

Do not delete, skip or weaken existing tests to
obtain a green report.

Add new coverage for all Phase II changes.

MANDATORY BROWSER SCENARIOS:

1. Student loads redesigned homepage.

2. Realistic food assets load correctly.

3. Search and category filters work.

4. ADD becomes quantity stepper.

5. Quantity remains synchronized across routes.

6. Rapid quantity changes produce correct totals.

7. Cart bar appears, updates and disappears correctly.

8. Food customization persists into cart and order.

9. QuickPick returns valid results in a feasible scenario.

10. QuickPick provides a correct explanation in an
    infeasible scenario.

11. Budget Builder supports individual food and
    coherent combinations.

12. Adding a combination updates the cart correctly.

13. Student A creates a Campus Together invitation.

14. Student B joins using the exact copied code.

15. Student B joins through the supported private link.

16. Invalid and expired group invitations fail gracefully.

17. Active Campus Drop can be ordered.

18. Sold-out and cancelled drops behave correctly.

19. Student Rewards are applied accurately.

20. Rewards reversal works for applicable cancellation.

21. Checkout creates exactly one order.

22. Kitchen receives order tasks.

23. Kitchen completes the required tasks.

24. Student receives appropriate live updates.

25. Public display shows the correct public token.

26. Pickup Terminal validates the correct private credential.

27. Duplicate pickup is rejected.

28. Wrong-role and wrong-account access are rejected.

29. Walk-in POS creates a valid simulated order.

30. POS receipt includes relevant order information.

31. Merchant edits menu availability.

32. Merchant changes stock safely.

33. Campus Control changes permitted configuration.

34. Campus Twin produces deterministic results.

35. Economics calculations remain consistent.

36. MCP fixture works and live status remains truthful.

37. Mobile navigation and cart bar work.

38. Reduced-motion mode works.

39. Keyboard navigation works.

40. Camera-denied fallback works.

41. Offline/stale state is communicated accurately.

42. Logout clears private cached information.

43. Returning to an authenticated session restores
    appropriate application state.

Include database-level tests for:

- Customization price tampering
- Quantity concurrency
- Inventory integrity
- Rewards earning/redemption
- Rewards concurrency
- Duplicate rewards transactions
- Refund and cancellation consistency
- Invitation-code compatibility
- Group date/time boundaries
- Group expiration
- Cross-campus and cross-role restrictions

Test payment and pickup security regressions.

For each significant defect, create a test that
would fail before the fix.

========================================================
43. VISUAL QA
========================================================

Capture actual application screenshots.

Store organized evidence in:

docs/qa/phase-ii/

Suggested coverage:

student/
merchant/
kitchen/
pickup/
display/
admin/
twin/
mobile/

Capture representative states:

- Home
- Search
- Explore
- Food details
- Quantity stepper
- Cart bar
- Cart
- Checkout
- Payment confirmation
- Order tracking
- Pickup pass
- QuickPick results
- QuickPick empty state
- Budget Builder
- Campus Together
- Campus Drops
- Student Rewards
- Account
- Campus information
- Campus collection guide
- Merchant menu
- Merchant inventory
- Kitchen
- POS
- Pickup Terminal
- Display
- Campus Control
- Campus Twin
- Economics
- Demo operator

Inspect screenshots rather than merely collecting them.

Review:

- Alignment
- Typography
- Image cropping
- Text overflow
- Spacing
- Empty states
- Navigation
- Button consistency
- Brand consistency
- Responsive behavior
- Content density

Fix obvious visual issues.

Do not claim visual review succeeded if
screenshots could not actually be inspected.

========================================================
44. IMPLEMENTATION ORDER
========================================================

Execute in coherent milestones.

MILESTONE A:
Audit, baseline measurements, backups where appropriate,
root-cause investigations and design system.

MILESTONE B:
Fix QuickPick and Campus Together defects.

MILESTONE C:
Brand identity, realistic food photography,
catalogue expansion and student shell.

MILESTONE D:
Shared cart state, quantity steppers, food details,
variants, customizations and cart redesign.

MILESTONE E:
Homepage, discovery, search, QuickPick,
Budget Builder, Together and Drops experiences.

MILESTONE F:
Student Rewards, checkout, order tracking,
notifications and account.

MILESTONE G:
Merchant, kitchen, POS, pickup and public display.

MILESTONE H:
Campus Control, Campus Twin, economics,
MCP and demo scenarios.

MILESTONE I:
Responsive refinement, accessibility,
performance, security and full regression testing.

MILESTONE J:
Final visual QA and documentation.

Update the implementation plan as genuine
dependencies become apparent.

Do not spend the entire phase only writing plans.

After understanding the existing codebase,
proceed with implementation.

========================================================
45. ENGINEERING AUTONOMY
========================================================

Work autonomously within the existing project.

Do not repeatedly ask the owner for approval on
routine implementation decisions.

Do not stop after implementing only the
homepage or visual styling.

Do not deliver a list of suggestions instead of
working application changes.

Use appropriate tools, local code inspection,
browser automation and tests.

Resolve ordinary build errors and implementation
issues independently.

Do not bypass permission restrictions.

If a required external capability is unavailable,
document the blocker and continue with other
independent work.

Examples of legitimate external blockers:

- Authorized Swiggy MCP access
- Actual ANITS menu
- Verified campus floor plan
- Real food photographs from the canteen
- Institutional pilot permission
- Physical scanner verification
- Genuine field measurements

Do not manufacture evidence for these items.

Do not claim to have run a test that was not run.

Do not call a feature complete if it is only
partially implemented.

Keep code maintainable.

Avoid giant monolithic components.

Avoid duplicated business logic.

Do not introduce a new framework merely to
solve a small interaction.

========================================================
46. FINAL ACCEPTANCE GATES
========================================================

The phase is not complete until the following
have been implemented and verified, or explicitly
documented as blocked by a genuine dependency.

PRODUCT:

- Original Swiggy-inspired Campus identity
- Cohesive consumer-commerce design
- Realistic food photography
- Expanded demonstration catalogue
- Dynamic student homepage
- Responsive food discovery
- Persistent synchronized quantity controls
- Polished cart bar
- Food variants and customizations
- Improved cart and checkout
- Prominent Student Rewards
- Improved order tracking
- Useful mobile experience

BUG FIXES:

- QuickPick root cause documented and handled
- Budget Builder verified and improved
- Group-window date/time defect resolved
- Generated invitation codes accepted correctly
- Raw internal error messages removed
- Cart quantities synchronized
- No broken navigation or dead controls

OPERATIONS:

- Merchant management
- Kitchen Live
- Walk-in POS
- Pickup Terminal
- Public display
- Campus Control
- Campus Twin
- Business economics
- Repeatable demonstration scenarios

ENGINEERING:

- Existing database preserved
- Existing security preserved
- Existing regression tests passing
- New regression coverage
- Clean type checking
- Clean lint
- Successful production build
- Verified local startup
- No unauthorized deployment
- No fabricated live integrations

========================================================
47. FINAL DELIVERABLES
========================================================

Update or create:

docs/PHASE_II_AUDIT.md
docs/PHASE_II_PLAN.md
docs/PHASE_II_ACCEPTANCE.md
docs/PHASE_II_IMPLEMENTATION_REPORT.md
docs/PHASE_II_QA.md
docs/DESIGN_SYSTEM.md
docs/ASSET_PROVENANCE.md
docs/STATUS.md
docs/QA.md
docs/ARCHITECTURE.md
docs/DATA_MODEL.md
docs/DECISIONS.md
docs/DEMO_GUIDE.md
docs/MCP_SETUP.md
README.md

Include:

1. Executive implementation summary.

2. Before-and-after feature matrix.

3. Root-cause analysis of observed defects.

4. Exact fixes applied.

5. New features implemented.

6. Database migrations and compatibility decisions.

7. Asset provenance.

8. Test results with actual counts.

9. Visual QA evidence.

10. Performance measurements.

11. Security review results.

12. Remaining limitations and external blockers.

13. Local startup instructions.

14. Demo account inventory.

15. Recommended competition demonstration sequence.

16. Clear manual verification checklist for the owner.

========================================================
48. FINAL LOCAL VERIFICATION
========================================================

Verify the actual application at:

http://127.0.0.1:5173/

Verify:

http://127.0.0.1:5173/api/health

Use the correct existing local environment.

Keep Docker and required services running
when appropriate.

If browser-opening restrictions remain, provide
the URL for manual inspection.

Do not confuse a browser automation host failure
with an application failure.

Report application health separately from
interactive browser availability.

The owner should be able to open the application
and immediately inspect the refined experience.

========================================================
49. FINAL RESPONSE FORMAT
========================================================

At the end, provide a clear, evidence-based report:

PHASE II STATUS

Completed:
Partially completed:
Blocked:
Not implemented:

BUG FIXES

Issue
Root cause
Resolution
Verification

PRODUCT IMPROVEMENTS

Student experience
Merchant experience
Kitchen experience
Pickup experience
Institutional experience
Business demonstration

TEST RESULTS

Unit:
Database:
Browser:
Accessibility:
Type check:
Lint:
Build:
Security advisors:
Performance review:

LOCAL APPLICATION

URL:
Health:
Database:
Available demo accounts:

DATA PRESERVATION

Report whether existing data, credentials and
migration history were preserved.

REMAINING WORK

Explicitly state external dependencies,
unverified behavior and incomplete requirements.

Do not give a fabricated percentage of completion.

Do not declare the project competition-ready unless
the actual evidence supports that assessment.

========================================================
50. BEGIN
========================================================

Begin by inspecting the existing workspace,
baseline application and original master specification.

Then proceed through the implementation milestones.

Prioritize genuine functionality, outstanding visual
quality, student affordability, operational correctness,
Swiggy-inspired commerce design and a coherent
end-to-end experience.

The finished application must demonstrate not only
that campus food can be ordered online, but that
BreakSync can coordinate student demand, canteen
preparation and collection within short academic breaks.

Build the most polished, coherent and technically
credible version of Swiggy Campus possible within
the available environment.

Do not stop at superficial visual changes.

Proceed.