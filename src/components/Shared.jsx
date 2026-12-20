import { useEffect, useRef, useState } from "react";
import { useShop } from "../store/ShopContext";
import { money } from "../utils/money";
export const go = (page) => {
  window.location.hash = page === "shop" ? "#/shop" : "#/" + page;
  window.scrollTo({ top: 0, behavior: "instant" });
};
export function ProductImage({ product, className = "" }) {
  return (
    <div
      className={"product-image " + className}
      role="img"
      aria-label={product.name + " in " + product.color}
      style={{
        "--px": ((product.image % 4) * 100) / 3 + "%",
        "--py": Math.floor(product.image / 4) * 50 + "%",
      }}
    />
  );
}
export function Header({ page, category }) {
  const { count } = useShop();
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    setMenuOpen(false);
  }, [page, category]);
  useEffect(() => {
    if (!menuOpen) return;
    const onEscape = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, [menuOpen]);
  return (
    <>
      <div className="announcement">
        Free delivery on orders above ₹999 <span>✳</span> Made to move.
      </div>
      <header className="header">
        <a className="wordmark" href="#/shop" aria-label="Stride home">
          STRIDE<span>.</span>
        </a>
        <button
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? "Close" : "Menu"}{" "}
          <span aria-hidden="true">{menuOpen ? "×" : "☰"}</span>
        </button>
        <nav
          id="main-navigation"
          className={menuOpen ? "is-open" : ""}
          aria-label="Main navigation"
        >
          {[
            ["All", "Shop"],
            ["Running", "Running"],
            ["Lifestyle", "Lifestyle"],
          ].map(([value, label]) => {
            const active = page === "shop" && category === value;
            return (
              <a
                key={value}
                className={active ? "active" : ""}
                aria-current={active ? "page" : undefined}
                href={value === "All" ? "#/shop" : "#/shop?category=" + value}
                onClick={() => setMenuOpen(false)}
              >
                {label}
              </a>
            );
          })}
        </nav>
        <a
          className="bag-link"
          href="#/bag"
          aria-label={`Shopping bag, ${count} items`}
        >
          <i className="bag-icon" aria-hidden="true" />
          <span>Bag</span>
          <strong>{count}</strong>
        </a>
      </header>
    </>
  );
}
export function Footer() {
  return (
    <footer>
      <a href="#/shop" className="footer-mark">
        STRIDE<span>.</span>
      </a>
      <span>Made with ❤️ by Mohammad Kaif</span>
      <span>Independent sneaker store · Demo</span>
    </footer>
  );
}
export function Steps({ current }) {
  return (
    <nav className="steps" aria-label="Checkout progress">
      {[
        ["bag", "Bag"],
        ["coupons", "Offers"],
        ["checkout", "Checkout"],
        ["success", "Complete"],
      ].map(([id, label], i) => (
        <span
          key={id}
          className={id === current ? "current" : ""}
          aria-current={id === current ? "step" : undefined}
        >
          <b>{i + 1}</b>
          {label}
        </span>
      ))}
    </nav>
  );
}
export function PriceSummary({
  children,
  total,
  label = "Price details",
  compact = false,
}) {
  return (
    <aside
      className={"summary panel " + (compact ? "compact" : "")}
      aria-label="Order summary"
    >
      <h2>{label}</h2>
      <dl>
        <div>
          <dt>Total MRP</dt>
          <dd>{money(total.mrp)}</dd>
        </div>
        <div>
          <dt>Product discount</dt>
          <dd className="positive">−{money(total.productDiscount)}</dd>
        </div>
        <div>
          <dt>Coupon discount</dt>
          <dd className={total.couponDiscount ? "positive" : ""}>
            {total.couponDiscount ? "−" : ""}
            {money(total.couponDiscount)}
          </dd>
        </div>
        <div>
          <dt>Delivery fee</dt>
          <dd className={!total.delivery ? "positive" : ""}>
            {total.delivery ? money(total.delivery) : "FREE"}
          </dd>
        </div>
        <div className="total-row">
          <dt>Amount payable</dt>
          <dd>{money(total.payable)}</dd>
        </div>
      </dl>
      {!!total.savings && (
        <div className="savings">
          ✓ You're saving {money(total.savings)} on this order
        </div>
      )}
      {children}
    </aside>
  );
}
export function Empty({
  title,
  description,
  action = "Explore the collection",
  onClick = () => go("shop"),
}) {
  return (
    <div className="empty panel">
      <span className="empty-symbol" aria-hidden="true">
        ↗
      </span>
      <h2>{title}</h2>
      <p>{description}</p>
      <button className="button primary" onClick={onClick}>
        {action} <span>→</span>
      </button>
    </div>
  );
}
export function Toast() {
  const { toast, undo, restore, dismissToast } = useShop();
  return (
    toast && (
      <div className="toast" role="status">
        <span>{toast}</span>
        {undo && <button onClick={restore}>Undo</button>}
        <button
          className="close"
          aria-label="Dismiss notification"
          onClick={dismissToast}
        >
          ×
        </button>
      </div>
    )
  );
}
export function Modal({ title, children, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby="modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="modal-body">
        <button className="modal-close" onClick={onClose} aria-label="Close">
          ×
        </button>
        <h2 id="modal-title">{title}</h2>
        {children}
      </div>
    </dialog>
  );
}
