import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Header({ user, setUser, setGlobalMsg }) {
  const navigate = useNavigate();

  return (
    <nav className="d-flex justify-content-between align-items-center site-header">
      <h3 className="brand" onClick={() => navigate('/')}>⚡ SR's Tech Arena</h3>
      <div>
        <Link className="btn btn-link" to="/">Home</Link>
        <Link className="btn btn-link" to="/cart">Cart</Link>
        {user ? (
          <>
            <span className="mx-2 text-success fw-semibold">Hi, {user.username}</span>
            <button
              className="btn btn-outline-secondary btn-sm"
              onClick={() => {
                setUser(null);
                localStorage.removeItem('sc_user');
                if (typeof setGlobalMsg === 'function') setGlobalMsg('Logged out successfully');
                navigate('/');
              }}
            >
              Logout
            </button>
          </>
        ) : (
          <Link className="btn btn-primary btn-sm ms-2" to="/auth">Login / Signup</Link>
        )}
      </div>
    </nav>
  );
}
