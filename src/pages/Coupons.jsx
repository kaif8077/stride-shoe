import { useState } from "react";
import { coupons } from "../data/coupons";
import { useShop } from "../store/ShopContext";
import { couponStatus, couponDiscount } from "../utils/pricing";
import { money, formatDate } from "../utils/money";
import { Empty, Steps, go } from "../components/Shared";
export default function Coupons() {
  const { items, totals, coupon, applyCoupon } = useShop();
  const [manual, setManual] = useState("");
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState({});
  const available = coupons.filter(
    (c) => couponStatus(c.code, totals.subtotal).valid,
  );
  const unavailable = coupons.filter(
    (c) => !couponStatus(c.code, totals.subtotal).valid,
  );
  const best = available.reduce(
    (best, c) =>
      !best ||
      couponDiscount(c, totals.subtotal) > couponDiscount(best, totals.subtotal)
        ? c
        : best,
    null,
  );
  function apply(code) {
    const res = applyCoupon(code);
    if (res.valid) go("bag");
    else
      setError(
        res.missing
          ? `Add ${money(res.missing)} more to unlock ${res.coupon.code}.`
          : res.reason,
      );
  }
  function offer(c) {
    const status = couponStatus(c.code, totals.subtotal);
    return (
      <article
        className={"coupon-card panel " + (!status.valid ? "unavailable" : "")}
        key={c.code}
      >
        <div className="coupon-top">
          <span className="coupon-code">{c.code}</span>
          {best?.code === c.code && <span className="best">BEST OFFER</span>}
          {coupon === c.code && <span className="best">APPLIED</span>}
        </div>
        <h3>{c.title}</h3>
        <p>{c.description}</p>
        <p className="coupon-meta">
          Min. order {money(c.min)} · Expires {formatDate(c.expiry)}
        </p>
        <div className="coupon-bottom">
          <button
            className="text-button"
            onClick={() => setExpanded((v) => ({ ...v, [c.code]: !v[c.code] }))}
            aria-expanded={!!expanded[c.code]}
          >
            {expanded[c.code] ? "Hide" : "View"} terms{" "}
            {expanded[c.code] ? "−" : "+"}
          </button>
          {status.valid ? (
            <button
              className="button primary small"
              onClick={() => apply(c.code)}
            >
              Apply <span>→</span>
            </button>
          ) : (
            <strong className="muted">
              {status.missing
                ? `Add ${money(status.missing)} more to unlock`
                : status.reason}
            </strong>
          )}
        </div>
        {expanded[c.code] && (
          <p className="terms">
            Only one coupon per order. Applies to the discounted merchandise
            subtotal, before delivery. Automatically removed if your bag no
            longer meets the minimum.
          </p>
        )}
      </article>
    );
  }
  return (
    <main className="page flow-page">
      <a href="#/bag" className="back">
        ← Back to bag
      </a>
      <Steps current="coupons" />
      <div className="page-heading">
        <div className="eyebrow accent">SAVINGS BUILT IN</div>
        <h1>
          Good deals<span>.</span>
        </h1>
        <p>Choose one offer for your bag.</p>
      </div>
      {!items.length ? (
        <Empty
          title="Add something to your bag first."
          description="Offers are based on your bag value."
        />
      ) : (
        <div className="coupons-layout">
          <div>
            <form
              className="panel coupon-entry"
              onSubmit={(e) => {
                e.preventDefault();
                apply(manual);
              }}
            >
              <label htmlFor="manual-coupon">Have a coupon code?</label>
              <div>
                <input
                  id="manual-coupon"
                  placeholder="Enter coupon code"
                  value={manual}
                  onChange={(e) => {
                    setManual(e.target.value.toUpperCase());
                    setError("");
                  }}
                  required
                />
                <button className="button dark" type="submit">
                  Apply
                </button>
              </div>
              {error && (
                <p className="error" role="alert">
                  {error}
                </p>
              )}
            </form>
            <h2 className="group-heading">
              Available <span>{available.length}</span>
            </h2>
            {available.length ? (
              available.map(offer)
            ) : (
              <p className="muted">
                No coupons are available for this subtotal.
              </p>
            )}
            <h2 className="group-heading">
              Unavailable <span>{unavailable.length}</span>
            </h2>
            {unavailable.length ? (
              unavailable.map(offer)
            ) : (
              <p className="muted">You've unlocked every offer.</p>
            )}
          </div>
          <aside className="panel coupon-aside">
            <h2>Your bag</h2>
            <div className="mini-total">
              <span>Bag subtotal</span>
              <strong>{money(totals.subtotal)}</strong>
            </div>
            {best && (
              <div className="savings">
                Best available saving:{" "}
                {money(couponDiscount(best, totals.subtotal))}
              </div>
            )}
            <button className="button outline wide" onClick={() => go("bag")}>
              Return to bag <span>→</span>
            </button>
          </aside>
        </div>
      )}
    </main>
  );
}
