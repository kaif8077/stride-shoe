import { useState, useRef } from "react";
import { useShop } from "../store/ShopContext";
import { getProduct } from "../data/products";
import { money } from "../utils/money";
import {
  detectCard,
  formatCard,
  formatExpiry,
  validCard,
  validUPI,
} from "../utils/payment";
import { Empty, Modal, PriceSummary, Steps, go } from "../components/Shared";
const addresses = [
  {
    id: "home",
    name: "Aarav Sharma",
    line: "24, Green Park Main",
    city: "New Delhi",
    state: "Delhi",
    pin: "110016",
    phone: "9999999999",
    label: "Home",
  },
  {
    id: "work",
    name: "Aarav Sharma",
    line: "42, Sector 44, Business Centre",
    city: "Gurugram",
    state: "Haryana",
    pin: "122003",
    phone: "9999999999",
    label: "Work",
  },
];
const banks = [
  "State Bank of India",
  "HDFC Bank",
  "ICICI Bank",
  "Axis Bank",
  "Kotak Mahindra Bank",
  "Punjab National Bank",
  "Bank of Baroda",
  "Canara Bank",
  "IndusInd Bank",
  "IDFC FIRST Bank",
  "Union Bank of India",
  "Yes Bank",
  "Federal Bank",
  "Bank of India",
];
const methods = [
  ["upi", "UPI", "Pay with an app or UPI ID"],
  ["card", "Debit / credit card", "Visa, Mastercard and RuPay"],
  ["netbanking", "Net banking", "Choose your bank"],
  ["cod", "Cash on delivery", "Pay when your order arrives"],
];
const blankAddress = {
  name: "",
  line: "",
  city: "",
  state: "",
  pin: "",
  phone: "",
  label: "Other",
};
export default function Checkout() {
  const { items, totals, setOrder } = useShop();
  const [saved, setSaved] = useState(addresses);
  const [address, setAddress] = useState(addresses[0]);
  const [addressMode, setAddressMode] = useState("");
  const [newAddress, setNewAddress] = useState(blankAddress);
  const [method, setMethod] = useState("upi");
  const [app, setApp] = useState("");
  const [upi, setUpi] = useState("");
  const [card, setCard] = useState({
    number: "",
    expiry: "",
    cvv: "",
    name: "",
  });
  const [bank, setBank] = useState("");
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [detailsOpen, setDetailsOpen] = useState(false);
  const lock = useRef(false);
  const allowedCOD = totals.payable < 5000;
  const paymentValid =
    method === "upi"
      ? validUPI(upi)
      : method === "card"
        ? validCard(card)
        : method === "netbanking"
          ? !!bank
          : allowedCOD;
  const addressValid =
    newAddress.name.trim().length >= 2 &&
    newAddress.line.trim().length >= 5 &&
    newAddress.city.trim() &&
    newAddress.state.trim() &&
    /^\d{6}$/.test(newAddress.pin) &&
    /^\d{10}$/.test(newAddress.phone);
  const cardType = detectCard(card.number);
  function handlePay() {
    if (lock.current || !paymentValid || !address || !items.length) return;
    lock.current = true;
    setProcessing(true);
    setError("");
    setTimeout(() => {
      if (method === "upi" && upi.trim().toLowerCase() === "fail@upi") {
        setError(
          "The simulated payment failed. No money was debited. Try a different demo UPI ID.",
        );
        setProcessing(false);
        lock.current = false;
        return;
      }
      const date = new Date();
      const delivery = new Date(date);
      delivery.setDate(delivery.getDate() + 4);
      setOrder({
        id: "STR-" + Date.now().toString(36).slice(-8).toUpperCase(),
        amount: totals.payable,
        method:
          method === "upi"
            ? app
              ? app + " (UPI)"
              : "UPI"
            : method === "card"
              ? cardType + " card"
              : method === "netbanking"
                ? "Net banking · " + bank
                : "Cash on delivery",
        date: date.toISOString(),
        delivery: delivery.toISOString(),
        isCOD: method === "cod",
        items: items.map((i) => ({ ...i, product: getProduct(i.id) })),
        address: { city: address.city, pin: address.pin },
      });
      setCard({ number: "", expiry: "", cvv: "", name: "" });
      setUpi("");
      go("success");
    }, 1100);
  }
  function setCardField(field, value) {
    setCard((c) => ({ ...c, [field]: value }));
    setError("");
  }
  function saveAddress(e) {
    e.preventDefault();
    if (!addressValid) return;
    const next = { ...newAddress, id: "custom-" + Date.now() };
    setSaved((s) => [...s, next]);
    setAddress(next);
    setAddressMode("");
    setNewAddress(blankAddress);
  }
  function selectMethod(m) {
    if (processing) return;
    setMethod(m);
    setError("");
  }
  if (!items.length)
    return (
      <main className="page flow-page">
        <Empty
          title="Your bag is empty."
          description="Pick something before starting checkout."
        />
      </main>
    );
  return (
    <main className="page flow-page checkout-page">
      <a href="#/bag" className="back">
        ← Back to bag
      </a>
      <Steps current="checkout" />
      <div className="page-heading">
        <div className="eyebrow accent">THE FINAL STEP</div>
        <h1>
          Checkout<span>.</span>
        </h1>
        <p>Everything looks good. Let's get moving.</p>
      </div>
      <div className="flow-grid">
        <div className="flow-main">
          <section className="panel address-panel">
            <div className="panel-heading">
              <h2>Delivery address</h2>
              <button
                className="text-button"
                onClick={() => setAddressMode("choose")}
                disabled={processing}
              >
                Change
              </button>
            </div>
            <div className="address-label">{address.label}</div>
            <strong>{address.name}</strong>
            <p>
              {address.line}
              <br />
              {address.city}, {address.state} {address.pin}
              <br />
              +91 {address.phone}
            </p>
            <button
              className="text-button"
              onClick={() => {
                setNewAddress(blankAddress);
                setAddressMode("new");
              }}
              disabled={processing}
            >
              + Add new address
            </button>
          </section>
          <section className="panel payments">
            <h2>Payment method</h2>
            <p className="demo-note">
              This is a demo checkout. Use fictional information only. No real
              payment is collected.
            </p>
            <fieldset disabled={processing}>
              <legend className="sr-only">Choose your payment method</legend>
              {methods.map(([id, title, description]) => (
                <div
                  key={id}
                  className={
                    "payment-option " +
                    (method === id ? "open" : "") +
                    (id === "cod" && !allowedCOD ? " disabled" : "")
                  }
                >
                  <label className="payment-radio">
                    <input
                      type="radio"
                      name="method"
                      value={id}
                      checked={method === id}
                      disabled={id === "cod" && !allowedCOD}
                      onChange={() => selectMethod(id)}
                    />
                    <span>
                      <strong>{title}</strong>
                      <small>
                        {id === "cod" && !allowedCOD
                          ? "Available for orders under ₹5,000."
                          : description}
                      </small>
                    </span>
                    <span className="payment-mark" aria-hidden="true">
                      {{ upi: "UPI", card: "▤", netbanking: "▥", cod: "₹" }[id]}
                    </span>
                  </label>
                  {method === id && (
                    <div className="method-body">
                      {id === "upi" && (
                        <>
                          <label className="field-label">
                            Choose UPI app (optional)
                          </label>
                          <div className="app-options">
                            {["Google Pay", "PhonePe", "Paytm"].map((a) => (
                              <button
                                key={a}
                                className={app === a ? "selected" : ""}
                                onClick={() => {
                                  setApp(a);
                                  setError("");
                                }}
                                aria-pressed={app === a}
                                type="button"
                              >
                                {a}
                              </button>
                            ))}
                          </div>
                          <label className="field-label" htmlFor="upi-id">
                            UPI ID
                          </label>
                          <input
                            id="upi-id"
                            placeholder="demo@upi"
                            value={upi}
                            onChange={(e) => {
                              setUpi(e.target.value);
                              setError("");
                            }}
                            aria-invalid={!!upi && !validUPI(upi)}
                            autoComplete="off"
                          />
                          {upi && !validUPI(upi) && (
                            <p className="error">Enter an ID like demo@upi.</p>
                          )}
                          <button
                            type="button"
                            className="text-button demo-fill"
                            onClick={() => {
                              setUpi("demo@upi");
                              setError("");
                            }}
                          >
                            Use demo UPI ID
                          </button>
                        </>
                      )}
                      {id === "card" && (
                        <>
                          <label className="field-label" htmlFor="card-number">
                            Card number{" "}
                            {cardType && (
                              <span className="card-brand">{cardType}</span>
                            )}
                          </label>
                          <input
                            id="card-number"
                            placeholder="4242 4242 4242 4242"
                            value={card.number}
                            inputMode="numeric"
                            autoComplete="off"
                            onChange={(e) =>
                              setCardField("number", formatCard(e.target.value))
                            }
                          />
                          <div className="form-row">
                            <div>
                              <label className="field-label" htmlFor="expiry">
                                Expiry (MM/YY)
                              </label>
                              <input
                                id="expiry"
                                placeholder="12/29"
                                value={card.expiry}
                                inputMode="numeric"
                                autoComplete="off"
                                onChange={(e) =>
                                  setCardField(
                                    "expiry",
                                    formatExpiry(e.target.value),
                                  )
                                }
                              />
                            </div>
                            <div>
                              <label className="field-label" htmlFor="cvv">
                                CVV
                              </label>
                              <input
                                id="cvv"
                                placeholder="123"
                                value={card.cvv}
                                type="password"
                                inputMode="numeric"
                                autoComplete="off"
                                onChange={(e) =>
                                  setCardField(
                                    "cvv",
                                    e.target.value
                                      .replace(/\D/g, "")
                                      .slice(0, 3),
                                  )
                                }
                              />
                            </div>
                          </div>
                          <label className="field-label" htmlFor="card-name">
                            Name on card
                          </label>
                          <input
                            id="card-name"
                            placeholder="DEMO USER"
                            value={card.name}
                            autoComplete="off"
                            onChange={(e) =>
                              setCardField("name", e.target.value)
                            }
                          />
                          {card.number &&
                            card.expiry &&
                            card.cvv &&
                            card.name &&
                            !validCard(card) && (
                              <p className="error">
                                Check the card number, expiry, CVV and name.
                              </p>
                            )}
                          <button
                            type="button"
                            className="text-button demo-fill"
                            onClick={() =>
                              setCard({
                                number: "4242 4242 4242 4242",
                                expiry:
                                  "12/" +
                                  String(new Date().getFullYear() + 3).slice(
                                    -2,
                                  ),
                                cvv: "123",
                                name: "DEMO USER",
                              })
                            }
                          >
                            Use demo card
                          </button>
                        </>
                      )}
                      {id === "netbanking" && (
                        <>
                          <label className="field-label">Popular banks</label>
                          <div className="app-options banks">
                            {banks.slice(0, 4).map((b) => (
                              <button
                                key={b}
                                onClick={() => setBank(b)}
                                type="button"
                                className={bank === b ? "selected" : ""}
                                aria-pressed={bank === b}
                              >
                                {b}
                              </button>
                            ))}
                          </div>
                          <label className="field-label" htmlFor="bank">
                            All banks
                          </label>
                          <select
                            id="bank"
                            value={bank}
                            onChange={(e) => setBank(e.target.value)}
                          >
                            <option value="">Select a bank</option>
                            {banks.map((b) => (
                              <option key={b}>{b}</option>
                            ))}
                          </select>
                        </>
                      )}
                      {id === "cod" && (
                        <p>
                          Have {money(totals.payable)} ready when your package
                          arrives. This order is simulated.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </fieldset>
            {error && (
              <p className="error payment-error" role="alert">
                {error}
              </p>
            )}
          </section>
        </div>
        <div className="summary-column checkout-summary">
          <PriceSummary total={totals} label="Order summary" compact>
            <div className="summary-items">
              {items.map((i) => (
                <p key={i.id + i.size}>
                  <span>
                    {getProduct(i.id).name} × {i.quantity}
                  </span>
                  <span>{money(getProduct(i.id).price * i.quantity)}</span>
                </p>
              ))}
            </div>
            <button
              className="button primary wide desktop-pay"
              disabled={!paymentValid || processing}
              onClick={handlePay}
            >
              {processing
                ? "Processing…"
                : (method === "cod" ? "Place order · " : "Pay ") +
                  money(totals.payable)}{" "}
              <span>{processing ? "" : "→"}</span>
            </button>
            <p className="safe-note">Mock payment · no charges</p>
          </PriceSummary>
        </div>
      </div>
      <div className="mobile-paybar">
        <div>
          <button
            className="text-button"
            onClick={() => setDetailsOpen((v) => !v)}
            aria-expanded={detailsOpen}
          >
            Amount payable {detailsOpen ? "▴" : "▾"}
          </button>
          <strong>{money(totals.payable)}</strong>
        </div>
        <button
          className="button primary"
          disabled={!paymentValid || processing}
          onClick={handlePay}
        >
          {processing
            ? "Processing…"
            : (method === "cod" ? "Place order · " : "Pay ") +
              money(totals.payable)}
        </button>
        {detailsOpen && (
          <div className="mobile-price-details">
            <p>
              MRP <b>{money(totals.mrp)}</b>
            </p>
            <p>
              Product discount <b>−{money(totals.productDiscount)}</b>
            </p>
            <p>
              Coupon discount <b>−{money(totals.couponDiscount)}</b>
            </p>
            <p>
              Delivery <b>{money(totals.delivery)}</b>
            </p>
          </div>
        )}
      </div>
      {processing && (
        <div className="processing-overlay" role="status">
          <span className="spinner" />
          <h2>Processing your order</h2>
          <p>Please wait. This is a simulated transaction.</p>
        </div>
      )}
      {addressMode && (
        <Modal
          title={
            addressMode === "choose"
              ? "Choose delivery address"
              : "Add a new address"
          }
          onClose={() => setAddressMode("")}
        >
          {addressMode === "choose" ? (
            <>
              <div className="address-options">
                {saved.map((a) => (
                  <button
                    key={a.id}
                    className={a.id === address.id ? "selected" : ""}
                    onClick={() => {
                      setAddress(a);
                      setAddressMode("");
                    }}
                  >
                    <strong>
                      {a.label} · {a.name}
                    </strong>
                    <span>
                      {a.line}, {a.city} {a.pin}
                    </span>
                  </button>
                ))}
              </div>
              <button
                className="button outline wide"
                onClick={() => {
                  setNewAddress(blankAddress);
                  setAddressMode("new");
                }}
              >
                + Add an address
              </button>
            </>
          ) : (
            <form onSubmit={saveAddress} className="address-form">
              {[
                ["name", "Full name"],
                ["line", "Street address"],
                ["city", "City"],
                ["state", "State"],
                ["pin", "PIN code"],
                ["phone", "Demo phone number"],
              ].map(([key, label]) => (
                <label key={key}>
                  {label}
                  <input
                    value={newAddress[key]}
                    required
                    placeholder={key === "phone" ? "9999999999" : ""}
                    inputMode={
                      ["pin", "phone"].includes(key) ? "numeric" : "text"
                    }
                    maxLength={
                      key === "pin" ? 6 : key === "phone" ? 10 : undefined
                    }
                    onChange={(e) =>
                      setNewAddress((a) => ({ ...a, [key]: e.target.value }))
                    }
                  />
                </label>
              ))}
              <button className="button primary wide" disabled={!addressValid}>
                Save address
              </button>
            </form>
          )}
        </Modal>
      )}
    </main>
  );
}
