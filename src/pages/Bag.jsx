import { useShop } from "../store/ShopContext";
import { getProduct } from "../data/products";
import { money } from "../utils/money";
import {
  ProductImage,
  PriceSummary,
  Steps,
  Empty,
  go,
} from "../components/Shared";
export default function Bag() {
  const {
    items,
    count,
    totals,
    coupon,
    removeCoupon,
    changeSize,
    changeQuantity,
    remove,
    toggleWishlist,
    wishlist,
  } = useShop();
  return (
    <main className="page flow-page">
      <a href="#/shop" className="back">
        ← Back to shopping
      </a>
      <Steps current="bag" />
      <div className="page-heading">
        <div className="eyebrow accent">YOUR PICKS</div>
        <h1>
          Your bag<span>.</span>
        </h1>
        <p>
          {count} {count === 1 ? "item" : "items"} ready to move with you.
        </p>
      </div>
      {!items.length ? (
        <Empty
          title="Your bag is empty."
          description="Your next favourite pair is waiting for you."
        />
      ) : (
        <div className="flow-grid">
          <div className="flow-main">
            <div className="delivery-note">
              <span className="delivery-icon" aria-hidden="true">
                ↗
              </span>
              <div>
                <strong>
                  {totals.freeDeliveryGap
                    ? `Add ${money(totals.freeDeliveryGap)} more for free delivery`
                    : "You unlocked free delivery!"}
                </strong>
                <div className="progress-track">
                  <div
                    style={{
                      width:
                        Math.min(100, (totals.subtotal / 1000) * 100) + "%",
                    }}
                  />
                </div>
              </div>
            </div>
            <div className="panel items-panel">
              <h2>Bag items</h2>
              {items.map((item) => {
                const p = getProduct(item.id);
                return (
                  <article
                    className="cart-item"
                    key={item.id + "-" + item.size}
                  >
                    <ProductImage product={p} />
                    <div className="cart-description">
                      <div className="brand">{p.brand}</div>
                      <h3>{p.name}</h3>
                      <p>{p.color}</p>
                      <label className="size-select">
                        UK size{" "}
                        <select
                          aria-label={"Size for " + p.name}
                          value={item.size}
                          onChange={(e) =>
                            changeSize(p.id, item.size, Number(e.target.value))
                          }
                        >
                          {p.sizes.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </label>
                      <div className="cart-actions">
                        <button
                          className="text-button"
                          onClick={() => remove(p.id, item.size)}
                        >
                          Remove
                        </button>
                        <button
                          className="text-button"
                          onClick={() => {
                            if (!wishlist.includes(p.id)) toggleWishlist(p.id);
                            remove(p.id, item.size);
                          }}
                        >
                          Move to wishlist
                        </button>
                      </div>
                    </div>
                    <div className="cart-right">
                      <strong>{money(p.price * item.quantity)}</strong>
                      <s>{money(p.mrp * item.quantity)}</s>
                      <div
                        className="stepper"
                        aria-label={"Quantity for " + p.name}
                      >
                        <button
                          aria-label={"Decrease quantity of " + p.name}
                          disabled={item.quantity === 1}
                          onClick={() =>
                            changeQuantity(p.id, item.size, item.quantity - 1)
                          }
                        >
                          −
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          aria-label={"Increase quantity of " + p.name}
                          disabled={item.quantity === 10}
                          onClick={() =>
                            changeQuantity(p.id, item.size, item.quantity + 1)
                          }
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
            <div className="panel coupon-preview">
              <div>
                <div className="eyebrow accent">OFFERS</div>
                <h2>
                  {coupon
                    ? "Coupon applied"
                    : "A little extra goes a long way."}
                </h2>
                {coupon ? (
                  <p>
                    <strong className="coupon-code">{coupon}</strong> · Saved{" "}
                    {money(totals.couponDiscount)}{" "}
                    <button className="text-button" onClick={removeCoupon}>
                      Remove
                    </button>
                  </p>
                ) : (
                  <p>Find the best available offer for your bag.</p>
                )}
              </div>
              <button className="button outline" onClick={() => go("coupons")}>
                {coupon ? "Change" : "View"} coupons <span>→</span>
              </button>
            </div>
          </div>
          <div className="summary-column">
            <PriceSummary total={totals}>
              <button
                className="button primary wide"
                onClick={() => go("checkout")}
              >
                Checkout <span>→</span>
              </button>
              <p className="safe-note">
                Secure mock checkout · no real payments
              </p>
            </PriceSummary>
          </div>
        </div>
      )}
    </main>
  );
}
