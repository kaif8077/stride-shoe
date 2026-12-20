import { createContext, useContext, useEffect, useState } from "react";
import { getProduct } from "../data/products";
import { bagSubtotal, couponStatus, totals } from "../utils/pricing";
const Context = createContext();
const KEY = "stride-shop-v1";
function load() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || "{}");
    const items = Array.isArray(data.items)
      ? data.items.filter(
          (i) =>
            getProduct(i.id)?.sizes.includes(i.size) &&
            Number.isInteger(i.quantity) &&
            i.quantity > 0 &&
            i.quantity <= 10,
        )
      : [];
    return {
      items,
      coupon: couponStatus(data.coupon, bagSubtotal(items)).valid
        ? data.coupon
        : "",
      wishlist: Array.isArray(data.wishlist)
        ? data.wishlist.filter(getProduct)
        : [],
    };
  } catch {
    return { items: [], coupon: "", wishlist: [] };
  }
}
export function ShopProvider({ children }) {
  const [state, setState] = useState(load);
  const [order, setOrder] = useState(null);
  const [toast, setToast] = useState(null);
  const [undo, setUndo] = useState(null);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {}
  }, [state]);
  useEffect(() => {
    if (!toast && !undo) return;
    const timer = setTimeout(() => {
      setToast(null);
      setUndo(null);
    }, 4800);
    return () => clearTimeout(timer);
  }, [toast, undo]);
  function updateItems(fn) {
    setState((s) => {
      const items = fn(s.items);
      return {
        ...s,
        items,
        coupon: couponStatus(s.coupon, bagSubtotal(items)).valid
          ? s.coupon
          : "",
      };
    });
  }
  function add(id, size, quantity = 1) {
    updateItems((items) => {
      const existing = items.find((i) => i.id === id && i.size === size);
      return existing
        ? items.map((i) =>
            i === existing
              ? { ...i, quantity: Math.min(10, i.quantity + quantity) }
              : i,
          )
        : [...items, { id, size, quantity }];
    });
    setToast("Added to your bag.");
    setUndo(null);
  }
  function changeQuantity(id, size, quantity) {
    updateItems((items) =>
      items.map((i) =>
        i.id === id && i.size === size
          ? { ...i, quantity: Math.max(1, Math.min(10, quantity)) }
          : i,
      ),
    );
  }
  function remove(id, size) {
    const item = state.items.find((i) => i.id === id && i.size === size);
    if (!item) return;
    updateItems((items) =>
      items.filter((i) => !(i.id === id && i.size === size)),
    );
    setUndo({ item, coupon: state.coupon });
    setToast("Item removed from bag.");
  }
  function restore() {
    if (!undo) return;
    const { item, coupon } = undo;
    setState((s) => {
      const current = s.items.find(
        (i) => i.id === item.id && i.size === item.size,
      );
      const items = current
        ? s.items.map((i) =>
            i === current
              ? { ...i, quantity: Math.min(10, i.quantity + item.quantity) }
              : i,
          )
        : [...s.items, item];
      return {
        ...s,
        items,
        coupon:
          s.coupon ||
          (couponStatus(coupon, bagSubtotal(items)).valid ? coupon : ""),
      };
    });
    setUndo(null);
    setToast("Item restored.");
  }
  function changeSize(id, oldSize, newSize) {
    if (oldSize === newSize) return;
    updateItems((items) => {
      const old = items.find((i) => i.id === id && i.size === oldSize);
      const duplicate = items.find((i) => i.id === id && i.size === newSize);
      return duplicate
        ? items
            .filter((i) => i !== old)
            .map((i) =>
              i === duplicate
                ? { ...i, quantity: Math.min(10, i.quantity + old.quantity) }
                : i,
            )
        : items.map((i) => (i === old ? { ...i, size: newSize } : i));
    });
  }
  function applyCoupon(code) {
    const result = couponStatus(code, bagSubtotal(state.items));
    if (result.valid) {
      setState((s) => ({ ...s, coupon: result.coupon.code }));
      setToast("Coupon applied!");
      setUndo(null);
    }
    return result;
  }
  function removeCoupon() {
    setState((s) => ({ ...s, coupon: "" }));
    setToast("Coupon removed.");
    setUndo(null);
  }
  function clearBag() {
    setState((s) => ({ ...s, items: [], coupon: "" }));
    setOrder(null);
    setUndo(null);
    setToast(null);
  }
  function toggleWishlist(id) {
    setState((s) => ({
      ...s,
      wishlist: s.wishlist.includes(id)
        ? s.wishlist.filter((x) => x !== id)
        : [...s.wishlist, id],
    }));
  }
  return (
    <Context.Provider
      value={{
        ...state,
        totals: totals(state.items, state.coupon),
        count: state.items.reduce((n, i) => n + i.quantity, 0),
        add,
        changeQuantity,
        remove,
        restore,
        changeSize,
        applyCoupon,
        removeCoupon,
        clearBag,
        toggleWishlist,
        order,
        setOrder,
        toast,
        undo,
        dismissToast: () => {
          setToast(null);
          setUndo(null);
        },
      }}
    >
      {children}
    </Context.Provider>
  );
}
export const useShop = () => useContext(Context);
