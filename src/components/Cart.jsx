import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function Cart({ user }) {
  const [items, setItems] = useState([]);
  const [products, setProducts] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;

    (async () => {
      const cartRes = await api.get(`/carts`, { params: { userId: user.id } });
      const cartItems = cartRes.data;

      const prodRes = await api.get(`/products`);
      const prodList = prodRes.data;
      const map = {};
      prodList.forEach((p) => (map[p.id] = p));

      setProducts(map);
      setItems(cartItems);
    })();
  }, [user]);

  const updateQty = async (id, qty) => {
    if (qty <= 0) {
      await api.delete(`/carts/${id}`);
      setItems(items.filter((it) => it.id !== id));
      return;
    }
    await api.patch(`/carts/${id}`, { quantity: qty });
    setItems(items.map((it) => (it.id === id ? { ...it, quantity: qty } : it)));
  };

  const total = items.reduce((sum, it) => sum + (products[it.productId]?.price || 0) * it.quantity, 0);

  if (!user) return <div className="alert alert-warning">Login to view your cart.</div>;

  return (
    <div className="cart-page">
      <h4 className="mb-3 text-white">Your Cart</h4>
      {items.length === 0 ? (
        <div className="alert alert-secondary">Cart is empty</div>
      ) : (
        <>
          <div className="table-responsive">
            <table className="table table-bordered align-middle">
              <thead>
                <tr>
                  <th className="text-white" style={{ minWidth: 240 }}>Product</th>
                  <th className="text-white text-center" style={{ width: 120 }}>Qty</th>
                  <th className="text-white text-end" style={{ width: 120 }}>Price</th>
                  <th className="text-white text-end" style={{ width: 140 }}>Subtotal</th>
                  <th className="text-white" style={{ width: 100 }}></th>
                </tr>
              </thead>
              <tbody>
                {items.map((it) => {
                  const p = products[it.productId];
                  return (
                    <tr key={it.id}>
                      <td>
                        <div className="d-flex align-items-center gap-3">
                          <img src={p?.image || 'https://via.placeholder.com/80'} alt={p?.name} className="cart-item-thumb" />
                          <div>
                            <div className="fw-semibold text-info">{p?.name}</div>
                            <div className="small text-muted">{p?.category}</div>
                          </div>
                        </div>
                      </td>
                      <td className="text-center text-info">
                        <div className="d-flex align-items-center justify-content-center">
                          <button className="btn btn-sm btn-outline-danger me-1" onClick={() => updateQty(it.id, it.quantity - 1)} aria-label={`Decrease quantity of ${p?.name}`}>
                            <i className="bi bi-dash-lg text-danger" aria-hidden="true"></i>
                          </button>
                          <div className="px-2">{it.quantity}</div>
                          <button className="btn btn-sm btn-outline-secondary ms-1" onClick={() => updateQty(it.id, it.quantity + 1)} aria-label={`Increase quantity of ${p?.name}`}>
                            <i className="bi bi-plus-lg text-success" aria-hidden="true"></i>
                          </button>
                        </div>
                      </td>
                      <td className="text-end text-info">₹ {p?.price}</td>
                      <td className="text-end text-info">₹ {p?.price * it.quantity}</td>
                      <td>
                        <button className="btn btn-danger btn-sm" onClick={() => updateQty(it.id, 0)}>Remove</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan="3" className="text-end fw-bold text-info">Total</td>
                  <td className="fw-bold text-info text-end">₹ {total}</td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="d-flex justify-content-end mt-3">
            <button className="btn btn-success" onClick={() => navigate('/checkout')}>Go to Checkout</button>
          </div>
        </>
      )}
    </div>
  );
}
