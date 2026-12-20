import test from "node:test";
import assert from "node:assert/strict";
import {
  totals,
  couponStatus,
  couponDiscount,
  findCoupon,
} from "../src/utils/pricing.js";
const now = new Date("2026-12-20T10:00:00Z");
test("empty bag has no delivery fee or payable total", () =>
  assert.deepEqual(totals([], null, now), {
    mrp: 0,
    subtotal: 0,
    productDiscount: 0,
    couponDiscount: 0,
    delivery: 0,
    payable: 0,
    savings: 0,
    freeDeliveryGap: 0,
  }));
test("below free shipping threshold: exact gap and fee", () => {
  const result = totals([{ id: "p05", size: 8, quantity: 1 }], null, now);
  assert.equal(result.subtotal, 899);
  assert.equal(result.delivery, 49);
  assert.equal(result.freeDeliveryGap, 101);
  assert.equal(result.payable, 948);
});
test("free shipping and capped percentage are correct", () => {
  const r = totals([{ id: "p01", size: 8, quantity: 2 }], "STRIDE15", now);
  assert.equal(r.mrp, 6998);
  assert.equal(r.subtotal, 4998);
  assert.equal(r.productDiscount, 2000);
  assert.equal(r.couponDiscount, 300);
  assert.equal(r.delivery, 0);
  assert.equal(r.payable, 4698);
});
test("flat coupon and case-insensitive lookup", () => {
  const r = totals([{ id: "p02", size: 8, quantity: 1 }], "first200", now);
  assert.equal(r.payable, 1699);
  assert.equal(r.couponDiscount, 200);
});
test("coupon minimum, invalid and expired validation", () => {
  assert.equal(couponStatus("DOUBLE500", 3759, now).missing, 240);
  assert.equal(couponStatus("INVALID", 3000, now).valid, false);
  assert.equal(
    couponStatus("FIRST200", 2000, new Date("2028-01-01")).valid,
    false,
  );
  assert.equal(couponDiscount(findCoupon("FIRST200"), 800, now), 0);
});
