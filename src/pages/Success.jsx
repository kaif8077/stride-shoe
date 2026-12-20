import { useShop } from "../store/ShopContext";
import { money, formatDate } from "../utils/money";
import { Empty, Steps, ProductImage, go } from "../components/Shared";
export default function Success() {
  const { order, clearBag } = useShop();
  if (!order)
    return (
      <main className="page flow-page">
        <Empty
          title="No completed order yet."
          description="Finish your checkout to see your confirmation."
          action="Back to bag"
          onClick={() => go("bag")}
        />
      </main>
    );
  function continueShopping() {
    clearBag();
    go("shop");
  }
  function receipt() {
    const text = [
      "STRIDE. — DEMO RECEIPT",
      order.id,
      formatDate(order.date),
      order.method,
      (order.isCOD ? "Amount due: " : "Amount paid: ") + money(order.amount),
      "Estimated delivery: " + formatDate(order.delivery),
      ...order.items.map(
        (i) =>
          i.product.name +
          " (UK " +
          i.size +
          ") × " +
          i.quantity +
          " — " +
          money(i.product.price * i.quantity),
      ),
      "No real transaction took place.",
    ].join("\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = order.id + "-receipt.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <main className="page flow-page success-page">
      <Steps current="success" />
      <section className="success-header">
        <div className="success-check" aria-hidden="true">
          ✓
        </div>
        <div className="eyebrow accent">
          {order.isCOD ? "ORDER CONFIRMED" : "PAYMENT SUCCESSFUL"}
        </div>
        <h1>
          You're on
          <br />
          the move<span>!</span>
        </h1>
        <p>Thanks for shopping with STRIDE. We've got your order.</p>
      </section>
      <section className="panel receipt">
        <div className="receipt-head">
          <div>
            <div className="eyebrow">ORDER CONFIRMATION</div>
            <h2>{order.id}</h2>
          </div>
          <span className="status-pill">✓ Confirmed</span>
        </div>
        <div className="receipt-details">
          <div>
            <span>
              {order.isCOD ? "Amount due on delivery" : "Amount paid"}
            </span>
            <strong>{money(order.amount)}</strong>
          </div>
          <div>
            <span>Payment method</span>
            <strong>{order.method}</strong>
          </div>
          <div>
            <span>Date & time</span>
            <strong>
              {formatDate(order.date)} ·{" "}
              {new Date(order.date).toLocaleTimeString("en-IN", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </strong>
          </div>
          <div>
            <span>Estimated delivery</span>
            <strong>{formatDate(order.delivery)}</strong>
          </div>
        </div>
        <h3>Your items</h3>
        {order.items.map((i) => (
          <div className="receipt-item" key={i.id + i.size}>
            <ProductImage product={i.product} />
            <div>
              <strong>{i.product.name}</strong>
              <p>
                UK {i.size} · Qty {i.quantity}
              </p>
            </div>
            <strong>{money(i.product.price * i.quantity)}</strong>
          </div>
        ))}
        <div className="receipt-destination">
          Delivery to {order.address.city}, {order.address.pin}
        </div>
      </section>
      <div className="success-actions">
        <button className="button primary" onClick={continueShopping}>
          Continue shopping <span>→</span>
        </button>
        <button className="button outline" onClick={receipt}>
          Download receipt ↓
        </button>
      </div>
      <p className="safe-note">
        Demo order only. No real payment or delivery will take place.
      </p>
    </main>
  );
}
