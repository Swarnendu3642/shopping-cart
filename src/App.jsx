import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./App.css"; // added for full-screen layout & tech styles
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Home from './components/Home';
import Cart from './components/Cart';
import Checkout from './components/Checkout';
import PaymentPage from './components/PaymentPage';
import PaymentSuccess from './components/PaymentSuccess';
import Auth from './Auth';
import api from './api';

const API = "http://localhost:4000"; // JSON Server URL

function App() {
  const [route, setRoute] = useState("/home");
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("sc_user");
    return stored ? JSON.parse(stored) : null;
  });
  const [globalMsg, setGlobalMsg] = useState("");

  useEffect(() => {
    localStorage.setItem("sc_user", JSON.stringify(user));
  }, [user]);

  // clear global messages after a short delay
  useEffect(() => {
    if (!globalMsg) return;
    const t = setTimeout(() => setGlobalMsg(""), 3000);
    return () => clearTimeout(t);
  }, [globalMsg]);

  // handle login from Auth
  const handleLogin = (u) => {
    setUser(u);
    // set global message informing login success
    setGlobalMsg('Logged in!');
  };

  return (
    // replaced container with container-fluid + centered content wrapper
    <BrowserRouter>
      <div className="container-fluid app-container">
        <div className="content py-4">
          <Header user={user} setUser={setUser} setGlobalMsg={setGlobalMsg} />

          {globalMsg && (
            <div className="alert alert-info mt-3" role="status">{globalMsg}</div>
          )}

          <main className="mt-4">
            <Routes>
              <Route path="/" element={<Home user={user} />} />
              <Route path="/cart" element={<Cart user={user} />} />
              <Route path="/checkout" element={<Checkout user={user} />} />
              <Route path="/payment" element={<PaymentPage user={user} />} />
              <Route path="/payment-success" element={<PaymentSuccess user={user} setGlobalMsg={setGlobalMsg} />} />
              <Route path="/auth" element={<Auth onLogin={handleLogin} setGlobalMsg={setGlobalMsg} />} />
            </Routes>
          </main>

          <footer className="text-center text-muted mt-5">SR's Tech Arena — React + JSON Server</footer>
        </div>
      </div>
    </BrowserRouter>
  );

}


// Inline Auth component removed (now provided by src/Auth.jsx)

export default App;
