import ReceiptActions from "@/components/receipt-actions";

type Order = {
  id: string; order_number: string; email: string; status: string; currency: string;
  subtotal_minor: string; shipping_minor: string; discount_minor: string; tax_minor: string; total_minor: string;
  shipping_address: { firstName?: string; lastName?: string; phone?: string; address?: string; city?: string; state?: string; country?: string };
  created_at: string;
};
type Item = { product_name: string; sku: string; size: string | null; color: string | null; quantity: number; unit_price_minor: string; line_total_minor: string };
type Payment = { status: string; provider: string; provider_reference: string | null; paid_at: string | null; amount_minor?: string; refunded_minor?: string };

const statusLabel = (status?: string) => {
  const value = (status || "unknown").toLowerCase();
  const labels: Record<string, string> = {
    successful: "Payment confirmed", paid: "Payment confirmed", refunded: "Payment refunded",
    pending: "Awaiting payment confirmation", processing: "Payment processing",
    failed: "Payment not completed", cancelled: "Payment cancelled",
  };
  return labels[value] || value.replaceAll("_", " ");
};

export default function OrderReceipt({ order, items, payment, kind }: {
  order: Order; items: Item[]; payment?: Payment | null; kind: "order" | "payment";
}) {
  const money = (value: string | number) => new Intl.NumberFormat("en-NG", {
    style: "currency", currency: order.currency, maximumFractionDigits: 2,
  }).format(Number(value || 0) / 100);
  const address = order.shipping_address ?? {};
  const paymentStatus = (payment?.status || "").toLowerCase();
  const isPaid = ["successful", "paid", "refunded"].includes(paymentStatus);
  const isRefunded = paymentStatus === "refunded" || Number(payment?.refunded_minor || 0) > 0;
  const paidAmount = payment?.amount_minor ?? order.total_minor;
  const refundedAmount = payment?.refunded_minor ?? "0";
  const provider = (payment?.provider || "not recorded").replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
  const orderDate = new Date(order.created_at);
  const formattedOrderDate = Number.isNaN(orderDate.getTime()) ? "Date unavailable" :
    orderDate.toLocaleString("en-NG", { dateStyle: "long", timeStyle: "short" });
  const documentTitle = kind === "payment" ? "PAYMENT RECEIPT" : "ORDER CONFIRMATION";

  return (
    <main className="venro-receipt-page">
      <style>{`
        @media print {
          @page { size: A4; margin: 14mm; }
          body { background: #fff !important; color: #111 !important; }
          .venro-receipt-page { max-width: none !important; margin: 0 !important; padding: 0 !important; box-shadow: none !important; border: 0 !important; }
          .venro-receipt-actions { display: none !important; }
          .venro-receipt-page * { color: #111 !important; box-shadow: none !important; }
          .venro-receipt-rule { border-color: #bbb !important; }
          .venro-receipt-section, .venro-receipt-payment, .venro-receipt-totals { break-inside: avoid; }
          .venro-receipt-status { border: 1px solid #aaa !important; }
          .venro-receipt-line { break-inside: avoid; }
        }
      `}</style>
      <div className="venro-receipt-top">
        <span>VÉNRO / BEYOND THE ORDINARY</span><span>{documentTitle}</span>
      </div>
      <header className="venro-receipt-brand">
        <div><div className="venro-receipt-wordmark">VÉNRO</div><span className="venro-receipt-brand-caption">A considered way to move.</span></div>
        <p>{kind === "payment" ? "Your payment, recorded." : "Your order, carefully recorded."}<br />Thank you for choosing VÉNRO.</p>
      </header>
      <div className="venro-receipt-rule" />

      <section className="venro-receipt-status" aria-label="Payment status">
        <span className={isPaid ? "venro-receipt-status-dot is-paid" : "venro-receipt-status-dot"} />
        <div>
          <strong>{kind === "payment"
            ? (isRefunded ? "PAYMENT RECEIPT — REFUND NOTED" : "PAYMENT CONFIRMED")
            : payment ? statusLabel(payment.status).toUpperCase() : "ORDER RECEIVED — PAYMENT NOT VERIFIED"}</strong>
          <small>{kind === "payment"
            ? "This document records a payment confirmed by VÉNRO."
            : isPaid ? "Your payment has been confirmed. This order record is up to date."
              : "Your order is recorded. A bank transfer is only marked paid after manual verification."}</small>
        </div>
        <span className="venro-receipt-status-tag">{isPaid ? "VERIFIED" : "NOT PAID"}</span>
      </section>

      <section className="venro-receipt-meta venro-receipt-section">
        <div><small>ORDER NUMBER</small><strong>{order.order_number}</strong></div>
        <div><small>DOCUMENT</small><strong>{kind === "payment" ? "Payment receipt" : "Order confirmation"}</strong></div>
        <div><small>ORDER DATE</small><strong>{formattedOrderDate}</strong></div>
        <div><small>ORDER STATUS</small><strong>{order.status.replaceAll("_", " ").toUpperCase()}</strong></div>
      </section>

      <section className="venro-receipt-address venro-receipt-section">
        <div>
          <small>CUSTOMER</small>
          <strong>{[address.firstName, address.lastName].filter(Boolean).join(" ") || "VÉNRO customer"}</strong>
          <span>{order.email}</span>{address.phone && <span>{address.phone}</span>}
        </div>
        <div>
          <small>DELIVERY ADDRESS</small><strong>{address.address || "Not provided"}</strong>
          <span>{[address.city, address.state].filter(Boolean).join(", ")}</span><span>{address.country || "Nigeria"}</span>
        </div>
      </section>

      <section className="venro-receipt-lines venro-receipt-section">
        <div className="venro-receipt-line venro-receipt-line-head">
          <span>ITEM / DESCRIPTION</span><span>QTY</span><span>UNIT PRICE</span><span>LINE TOTAL</span>
        </div>
        {items.map((item, index) => (
          <div className="venro-receipt-line" key={`${item.sku}-${index}`}>
            <span>
              <strong>{item.product_name}</strong>
              <small>{item.sku ? `SKU ${item.sku}` : "VÉNRO piece"}
                {[item.size, item.color].filter(Boolean).length > 0 ? ` · ${[item.size, item.color].filter(Boolean).join(" / ")}` : ""}
              </small>
            </span>
            <span>{item.quantity}</span><span>{money(item.unit_price_minor)}</span><span>{money(item.line_total_minor)}</span>
          </div>
        ))}
      </section>

      <section className="venro-receipt-totals venro-receipt-section">
        <div><span>SUBTOTAL</span><strong>{money(order.subtotal_minor)}</strong></div>
        <div><span>DELIVERY</span><strong>{Number(order.shipping_minor) === 0 ? "Complimentary" : money(order.shipping_minor)}</strong></div>
        {Number(order.discount_minor) > 0 && <div><span>DISCOUNT</span><strong>−{money(order.discount_minor)}</strong></div>}
        {Number(order.tax_minor) > 0 && <div><span>TAX</span><strong>{money(order.tax_minor)}</strong></div>}
        <div className="venro-receipt-grand">
          <span>{kind === "payment" ? "AMOUNT RECEIVED" : "ORDER TOTAL"}</span>
          <strong>{money(kind === "payment" ? paidAmount : order.total_minor)}</strong>
        </div>
        {kind === "payment" && Number(refundedAmount) > 0 &&
          <div className="venro-receipt-refund"><span>REFUNDED</span><strong>−{money(refundedAmount)}</strong></div>}
      </section>

      {payment && <section className="venro-receipt-payment venro-receipt-section">
        <div className="venro-receipt-payment-heading">
          <div><small>PAYMENT RECORD</small><strong>{statusLabel(payment.status)}</strong></div>
          <span className={isPaid ? "venro-receipt-payment-pill is-paid" : "venro-receipt-payment-pill"}>{payment.status.replaceAll("_", " ").toUpperCase()}</span>
        </div>
        <div><span>PAYMENT METHOD</span><strong>{provider}</strong></div>
        <div><span>TRANSACTION REFERENCE</span><strong>{payment.provider_reference || "Not supplied"}</strong></div>
        <div><span>{isPaid ? "CONFIRMED ON" : "CONFIRMATION"}</span><strong>
          {payment.paid_at ? new Date(payment.paid_at).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" }) : "Awaiting manual verification"}
        </strong></div>
        {kind === "order" && isPaid && <div><span>AMOUNT RECEIVED</span><strong>{money(paidAmount)}</strong></div>}
        {kind === "order" && !isPaid && <p className="venro-receipt-payment-note">
          Please keep your transfer evidence until the payment status changes to confirmed in your account.
        </p>}
        {kind === "payment" && Number(refundedAmount) > 0 &&
          <div><span>REFUND RECORDED</span><strong>{money(refundedAmount)}</strong></div>}
      </section>}

      <footer className="venro-receipt-foot">
        <strong>Thank you for moving with VÉNRO.</strong>
        <p>Keep this document for your records. For order, delivery or payment assistance, visit
          {" "}<a href="https://venro.onrender.com/contact">venro.onrender.com/contact</a> or sign in to message VÉNRO Client Care.
        </p>
        <span>VÉNRO · NIGERIA · VENRO.ONRENDER.COM</span>
        <small className="venro-receipt-foot-note">{kind === "payment"
          ? "This receipt confirms only the payment details shown above."
          : "This order confirmation is not proof of payment unless the payment status above is confirmed."}</small>
      </footer>
      <ReceiptActions />
    </main>
  );
}
