import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function PaymentPage({ user }) {
  const [method, setMethod] = useState('card');
  const [form, setForm] = useState({});
  const [error, setError] = useState('');
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [orderId, setOrderId] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // calculate total from carts/products if user available
    (async () => {
      if (!user) {
        setTotal(0);
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const cartRes = await api.get('/carts', { params: { userId: user.id } });
        const cartItems = cartRes.data || [];
        if (cartItems.length === 0) {
          setTotal(0);
          return;
        }
        const prodRes = await api.get('/products');
        const prodList = prodRes.data || [];
        const map = {};
        prodList.forEach((p) => (map[String(p.id)] = p));
        const t = cartItems.reduce((s, it) => {
          const p = map[String(it.productId)] || map[it.productId] || { price: 0 };
          return s + (p.price || 0) * it.quantity;
        }, 0);
        setTotal(t);
        // ensure stable order id is read or created here as well (in case user landed directly)
        const existing = sessionStorage.getItem('currentOrderId');
        if (existing) setOrderId(existing);
        else {
          const id = `ORD${Date.now()}`;
          sessionStorage.setItem('currentOrderId', id);
          setOrderId(id);
        }
      } catch (err) {
        setTotal(0);
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    // basic validation depending on method
    if (method === 'card') {
      const { cardNumber, name, expiry, cvv } = form;
      if (!cardNumber || !name || !expiry || !cvv) return setError('Enter all card fields');
    }
    if (method === 'netbanking') {
      if (!form.bank) return setError('Select a bank');
    }
    if (method === 'upi') {
      if (!form.upi) return setError('Enter UPI ID');
    }
    // if amount is large, show confirmation modal; otherwise proceed
    if (!loading && total >= 5000) {
      setConfirmOpen(true);
      return;
    }
    setError('');
    navigate('/payment-success');
  };

  const confirmAndPay = () => {
    setConfirmOpen(false);
    setError('');
    navigate('/payment-success');
  };

  return (
    <div>
      <h4 className="mb-3">Secure Payment</h4>

      <div className="card p-3">
        <div className="row gx-4">
          <div className="col-md-5 border-end">
            <div className="mb-3">
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <div className="fw-bold">SR's Tech Arena</div>
                  <div className="text-muted small">Order payment</div>
                </div>
                        <div className="text-end">
                          <div className="small text-muted">Order ID</div>
                          <div className="fw-bold">{orderId ? orderId : '#—'}</div>
                        </div>
              </div>
            </div>

            <div className="mb-3 p-3 bg-light rounded">
              <div className="d-flex align-items-center justify-content-between">
                <div className="small text-muted">Amount to pay</div>
                <div className="h4 text-primary">{loading ? '—' : `₹ ${total}`}</div>
              </div>
            </div>

            <div className="mb-3">
              <div className="small text-muted mb-2">Payment methods</div>
              <div className="d-flex gap-2 flex-wrap">
                <button type="button" className={`btn btn-outline-secondary d-flex align-items-center px-3 ${method==='card'?'active':''}`} onClick={() => setMethod('card')}>
                  <i className="bi bi-credit-card me-2"></i>Card
                </button>
                <button type="button" className={`btn btn-outline-secondary d-flex align-items-center px-3 ${method==='netbanking'?'active':''}`} onClick={() => setMethod('netbanking')}>
                  <i className="bi bi-building me-2"></i>Netbanking
                </button>
                <button type="button" className={`btn btn-outline-secondary d-flex align-items-center px-3 ${method==='upi'?'active':''}`} onClick={() => setMethod('upi')}>
                  <i className="bi bi-qr-code me-2"></i>UPI
                </button>
              </div>
            </div>

            <div className="small text-muted">We use secure encryption to protect your transaction.</div>
          </div>

          <div className="col-md-7 payment-form">
            <form onSubmit={handleSubmit}>
              {method === 'card' && (
                <>
                  <div className="mb-3 input-icon">
                    <label className="form-label">Card number</label>
                    <i className="bi bi-credit-card-fill"></i>
                    <input name="cardNumber" placeholder="xxxx xxxx xxxx xxxx" className="form-control" onChange={handleChange} />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Name on card</label>
                    <input name="name" placeholder="Full name" className="form-control" onChange={handleChange} />
                  </div>
                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <label className="form-label">Expiry</label>
                      <input name="expiry" placeholder="MM/YY" className="form-control" onChange={handleChange} />
                    </div>
                    <div className="col-6">
                      <label className="form-label">CVV</label>
                      <input name="cvv" placeholder="CVV" className="form-control" onChange={handleChange} />
                    </div>
                  </div>
                </>
              )}

              {method === 'netbanking' && (
                <div className="mb-3">
                  <label className="form-label">Choose your bank</label>
                  <select name="bank" className="form-select" onChange={handleChange}>
                    <option value="">Select bank</option>
                    <option value="sbi">SBI</option>
                    <option value="hdfc">HDFC</option>
                    <option value="icici">ICICI</option>
                    <option value="axis">Axis</option>
                  </select>
                </div>
              )}

              {method === 'upi' && (
                <div className="mb-3">
                  <label className="form-label">UPI ID</label>
                  <input name="upi" className="form-control" placeholder="example@bank" onChange={handleChange} />
                </div>
              )}

              {error && <div className="alert alert-danger">{error}</div>}

              <div className="d-flex justify-content-between align-items-center mt-4">
                <button type="button" className="btn btn-outline-secondary" onClick={() => navigate('/checkout')}>Cancel</button>
                <div>
                  <button type="submit" className="btn btn-primary me-2">Pay {loading ? '' : `₹ ${total}`}</button>
                  <button type="button" className="btn btn-link" onClick={() => navigate('/cart')}>Back to Cart</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
      {confirmOpen && (
        <div className="confirm-backdrop">
          <div className="confirm-modal">
            <h5>Confirm Payment</h5>
            <p>You're about to pay <strong>₹ {total}</strong>. Do you want to proceed?</p>
            <div className="d-flex justify-content-end">
              <button className="btn btn-outline-light" onClick={() => setConfirmOpen(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={confirmAndPay}>Confirm & Pay</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
