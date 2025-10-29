import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { jsPDF } from 'jspdf';

export default function PaymentSuccess({ user, setGlobalMsg }) {
  const navigate = useNavigate();
  const [clearing, setClearing] = useState(true);
  const [invoiceItems, setInvoiceItems] = useState([]);
  const [invoiceTotal, setInvoiceTotal] = useState(0);
  const [orderId] = useState(() => sessionStorage.getItem('currentOrderId') || `ORD${Date.now()}`);

  useEffect(() => {
    // fetch cart and products, build invoice snapshot, then clear cart
    (async () => {
      if (!user) {
        setClearing(false);
        if (setGlobalMsg) setGlobalMsg('Payment completed');
        return;
      }

      try {
        setClearing(true);
        const res = await api.get('/carts', { params: { userId: user.id } });
        const items = res.data || [];
        const prodRes = await api.get('/products');
        const prodList = prodRes.data || [];
        const map = {};
        prodList.forEach((p) => (map[String(p.id)] = p));

        const invoice = items.map((it) => {
          const p = map[String(it.productId)] || { name: 'Unknown', price: 0 };
          return {
            id: it.id,
            productId: it.productId,
            name: p.name,
            qty: it.quantity,
            price: p.price,
            subtotal: (p.price || 0) * it.quantity,
          };
        });

        const total = invoice.reduce((s, i) => s + i.subtotal, 0);
        setInvoiceItems(invoice);
        setInvoiceTotal(total);

        // delete each cart entry
        await Promise.all(items.map((it) => api.delete(`/carts/${it.id}`)));
        if (setGlobalMsg) setGlobalMsg('Payment successful — cart cleared');
        // keep orderId in sessionStorage until user continues shopping or downloads
      } catch (err) {
        if (setGlobalMsg) setGlobalMsg('Payment processed — failed to clear cart (try again)');
      } finally {
        setClearing(false);
      }
    })();
  }, [user, setGlobalMsg]);

  const downloadInvoice = () => {
    const doc = new jsPDF();
    const title = 'Invoice';
    doc.setFontSize(16);
    doc.text(title, 14, 20);
    doc.setFontSize(11);
    doc.text(`Order ID: ${orderId}`, 14, 30);
    doc.text(`Date: ${new Date().toLocaleString()}`, 14, 36);
    doc.text(`Customer: ${user?.username || 'Guest'}`, 14, 42);

    let y = 52;
    doc.setFontSize(11);
    doc.text('Qty', 14, y);
    doc.text('Product', 34, y);
    doc.text('Price', 140, y);
    doc.text('Subtotal', 170, y);
    y += 6;

    invoiceItems.forEach((it) => {
      doc.text(String(it.qty), 14, y);
      doc.text(it.name || 'Unknown', 34, y);
      doc.text(`Rs ${it.price}`, 140, y);
      doc.text(`Rs ${it.subtotal}`, 170, y);
      y += 8;
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
    });

    doc.setFontSize(12);
    doc.text(`Total: Rs ${invoiceTotal}`, 14, y + 8);

    doc.save(`${orderId || 'invoice'}.pdf`);
  };

  const handleContinue = () => {
    try { sessionStorage.removeItem('currentOrderId'); } catch (e) { /* ignore */ }
    navigate('/');
  };

  return (
    <div centre className="text-center p-4">
      <h4 className="text-success">Payment Succeeded</h4>
      <p>Your payment was processed successfully. Thank you for your purchase.</p>
      {clearing ? (
        <div className="mb-3">Finalizing order…</div>
      ) : null}

      <div className="mb-3">Order ID: <strong>{orderId}</strong></div>

      <div className="d-flex justify-content-center gap-2 mb-3">
        <button className="btn btn-outline-primary" onClick={() => navigate('/cart')}>Back to Cart</button>
        <button className="btn btn-secondary" onClick={downloadInvoice} disabled={invoiceItems.length === 0}>Download Invoice (PDF)</button>
        <button className="btn btn-primary" onClick={handleContinue}>Continue Shopping</button>
      </div>

      {invoiceItems.length > 0 && (
        <div className="invoice-preview mt-3 text-start mx-auto" style={{maxWidth:600}}>
          <h6>Invoice preview</h6>
          <table className="table table-sm table-borderless">
            <thead>
              <tr><th>Qty</th><th>Product</th><th className="text-end">Subtotal</th></tr>
            </thead>
            <tbody>
              {invoiceItems.map((it) => (
                <tr key={it.id}><td className="text-dark">{it.qty}</td><td className="text-dark">{it.name}</td><td className="text-dark">₹ {it.subtotal}</td></tr>
              ))}
            </tbody>
            <tfoot>
              <tr><td></td><td className="fw-bold">Total</td><td className="text-dark fw-bold">₹ {invoiceTotal}</td></tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}
