import React, { useEffect, useState } from 'react';
import api from '../api';

export default function Home({ user }) {
  const [products, setProducts] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get('/products')
      .then((res) => setProducts(res.data))
      .catch(() => setMessage('Failed to load products'));
  }, []);

  const addToCart = async (p, setMessageParent) => {
    if (!user) return setMessageParent?.('Please login first.');

    const res = await api.get('/carts', { params: { userId: user.id, productId: p.id } });
    const existing = res.data;

    if (existing.length > 0) {
      const item = existing[0];
      await api.patch(`/carts/${item.id}`, { quantity: item.quantity + 1 });
    } else {
      await api.post('/carts', { userId: user.id, productId: p.id, quantity: 1 });
    }

    setMessageParent?.(`${p.name} added to cart.`);
  };

  return (
    <div>
      <h4 className="mb-3">Featured Tech Products</h4>
      {message && <div className="alert alert-info">{message}</div>}

      <div className="row">
        {products.map((p) => (
          <div key={p.id} className="col-sm-6 col-md-4 col-lg-3 mb-4">
            <div className="card h-100 tech-card">
              <img src={p.image || 'https://via.placeholder.com/400x240?text=Tech'} className="card-img-top" alt={p.name} />
              <div className="card-body d-flex flex-column">
                <h5 className="product-title">{p.name}</h5>
                <p className="text-muted small mb-2">{p.category}</p>
                <p className="mb-3">₹ {p.price}</p>
                <button className="btn btn-primary mt-auto" onClick={() => addToCart(p, setMessage)}>
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
