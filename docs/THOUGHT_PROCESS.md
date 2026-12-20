# Design direction and engineering decisions

## Concept
STRIDE. is an independent fictional sneaker store. The design pairs an editorial product campaign with a restrained, neutral catalogue. Bold typography and a burnt-orange accent create hierarchy; individually styled shoe photos use a consistent warm-grey background. The checkout flow moves to uncluttered, single-purpose panels and keeps financial information close to actions.

## Key decisions
- Variant is part of a cart item's identity: the same shoe in different sizes remains two separate lines. Changing to an existing size merges quantities with a limit of ten.
- The pricing module is a pure function reused across all cart/checkout screens. Product discounts come from MRP, coupon discounts come from the discounted merchandise subtotal, and delivery is ₹49 unless subtotal exceeds ₹999. Percent coupons floor to whole rupees and apply their cap. Eligibility is recalculated when cart items change.
- The shared shop context stores only cart, coupon and wishlist in localStorage. Coupon eligibility is checked on load and on each edit.
- Checkout uses fictional saved addresses and explicitly warns against real payment data. Card/UPI entry stays in component memory; the mock processor never contacts any payment provider. A processing guard blocks duplicate submission. COD eligibility is based on the final amount payable.
- Desktop uses a sticky price-summary panel. Mobile uses a sticky pay bar with an expandable price breakdown. Native controls, clear labels, visible keyboard focus, reduced-motion support and semantic content reduce accessibility barriers.
- Mock data and generated imagery keep the build self-contained; generated product photographs are stored in a single grid and rendered one tile per card using background positioning. Hash routing makes the application easy to deploy as static assets.

## Trade-offs and improvements
- In-memory address edits and mock order confirmation are intentionally temporary; a production app needs secure account identity and order persistence.
- The card checks are useful frontend format and Luhn checks, not a guarantee that a real card is valid. A real checkout must use certified payment provider hosted fields.
- The catalogue uses fictional brands, not physical inventory. A real store needs live inventory, stock and size availability, return/exchange policies, delivery service integration, and a server-authoritative pricing engine.
- With more time, add real-world accessibility testing with screen readers, running the included end-to-end browser tests in CI, image art direction by shoe size and color, better loading/error boundaries, and granular analytics that respect privacy.
