import { getProduct } from "../data/products.js";
import { coupons } from "../data/coupons.js";
export function bagSubtotal(items) {
  return items.reduce(
    (total, item) => total + (getProduct(item.id)?.price || 0) * item.quantity,
    0,
  );
}
export function findCoupon(code) {
  return coupons.find(
    (c) =>
      c.code ===
      String(code || "")
        .trim()
        .toUpperCase(),
  );
}
export function couponDiscount(coupon, subtotal, now = new Date()) {
  if (
    !coupon ||
    subtotal < coupon.min ||
    now > new Date(coupon.expiry + "T23:59:59")
  )
    return 0;
  const value =
    coupon.type === "flat"
      ? coupon.value
      : Math.min(Math.floor((subtotal * coupon.value) / 100), coupon.cap);
  return Math.min(subtotal, value);
}
export function couponStatus(code, subtotal, now = new Date()) {
  const coupon = findCoupon(code);
  if (!coupon)
    return {
      valid: false,
      reason: "That code is not recognised. Double-check and try again.",
    };
  if (now > new Date(coupon.expiry + "T23:59:59"))
    return { valid: false, reason: "This coupon has expired.", coupon };
  if (subtotal < coupon.min)
    return { valid: false, missing: coupon.min - subtotal, coupon };
  return {
    valid: true,
    coupon,
    discount: couponDiscount(coupon, subtotal, now),
  };
}
export function totals(items, code, now = new Date()) {
  const subtotal = bagSubtotal(items);
  const mrp = items.reduce(
    (total, item) => total + (getProduct(item.id)?.mrp || 0) * item.quantity,
    0,
  );
  const coupon = couponDiscount(findCoupon(code), subtotal, now);
  const delivery = subtotal === 0 || subtotal > 999 ? 0 : 49;
  return {
    mrp,
    subtotal,
    productDiscount: mrp - subtotal,
    couponDiscount: coupon,
    delivery,
    payable: subtotal - coupon + delivery,
    savings: mrp - subtotal + coupon,
    freeDeliveryGap: subtotal > 999 || !subtotal ? 0 : 1000 - subtotal,
  };
}
