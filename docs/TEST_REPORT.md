# Test report

The project built successfully with Vite. All eight Node unit tests passed.

The production build was exercised using Chromium at 1440 × 900 and 360 × 800. Both runs passed:
- The full 12-product catalogue renders, search empty state works, category and price sort change results.
- Size selection, adding items, changing bag size and quantity, and live bag count work.
- Refresh preserves bag contents.
- Invalid coupon receives a clear error; STRIDE15 applies the capped ₹300 discount and the ₹3,098 payable total matches on bag, checkout and success.
- Saved address selection, demo card validation, net banking selection, COD selection and UPI validity work.
- A fail@upi mock transaction fails without charges; retry using demo@upi succeeds.
- Success shows the order and exact amount; Continue shopping clears the bag.
- No horizontal page overflow or unhandled JavaScript page errors during the flow.

The unit tests additionally verify coupon expiry, eligibility, a paid-delivery case, empty totals, card issuer detection, number and expiry formatting, and Luhn validation.

Screenshots are in docs/screenshots/ and the 70-second full-flow recording is docs/stride-demo.mp4. A real payment gateway, backend and real inventory are intentionally outside the scope.
