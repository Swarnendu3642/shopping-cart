import React, { useEffect, useState } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';

export default function Checkout({ user }) {
  const [items, setItems] = useState([]);
  const [products, setProducts] = useState({});
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    (async () => {
      try {
        setLoading(true);
        const cartRes = await api.get('/carts', { params: { userId: user.id } });
        const cartItems = cartRes.data || [];

        const prodRes = await api.get('/products');
        const prodList = prodRes.data || [];
        const map = {};
        // normalize keys as strings to avoid type-mismatch between productId number/string
        prodList.forEach((p) => (map[String(p.id)] = p));

        setProducts(map);
        setItems(cartItems);
      } catch (err) {
        // keep items empty on error
        setItems([]);
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  const total = items.reduce((sum, it) => {
    const prod = products[String(it.productId)] || products[it.productId] || { price: 0 };
    return sum + (prod.price || 0) * it.quantity;
  }, 0);

  if (!user) return <div className="alert alert-warning">Login to checkout.</div>;

  return (
    <div>
      <h4 className="mb-3">Checkout</h4>

      {loading ? (
        <div className="text-center py-4">Loading cart…</div>
      ) : items.length === 0 ? (
        <div className="alert alert-secondary">Cart is empty</div>
      ) : (
        <>
          <div className="table-responsive">
            <table className="table table-bordered align-middle">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Qty</th>
                  <th className="text-danger">Price</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it) => {
                  const prod = products[String(it.productId)] || products[it.productId] || { name: 'Unknown', price: 0 };
                  return (
                    <tr key={it.id}>
                      <td className="text-dark">{prod.name}</td>
                      <td className="text-dark">{it.quantity}</td>
                      <td className="text-dark">₹ {prod.price}</td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan="2" className="text-info fw-bold">Total</td>
                  <td className="text-primary fw-bold">₹ {total}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="d-flex justify-content-between mt-3">
            <div>
              <button className="btn btn-secondary" onClick={() => navigate('/cart')}>Back to Cart</button>
            </div>
            <div>
              <button
                className="btn btn-primary"
                onClick={() => {
                  // keep a stable order id across multiple "Proceed to Payment" clicks
                  const existing = sessionStorage.getItem('currentOrderId');
                  if (!existing) {
                    const id = `ORD${Date.now()}`;
                    sessionStorage.setItem('currentOrderId', id);
                  }
                  navigate('/payment');
                }}
              >
                Proceed to Payment
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
