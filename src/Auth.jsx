import React, { useState } from "react";
import api from "./api";

import { useNavigate } from 'react-router-dom';

export default function Auth({ onLogin, setGlobalMsg }) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotUsername, setForgotUsername] = useState("");
  const [forgotNewPassword, setForgotNewPassword] = useState("");
  const navigate = useNavigate();
  // password strength: min 8 chars, at least 1 lowercase, 1 uppercase, 1 digit and 1 special char
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password) return setMsg("Enter all fields");
    // clear previous messages
    setMsg("");

    try {
      if (isLogin) {
        // First check if username exists
        const resByUser = await api.get(`/users`, { params: { username } });
        const usersByUser = resByUser.data;
        if (usersByUser.length === 0) {
          setMsg("User doesn't exist");
        } else {
          const user = usersByUser[0];
          // check password
          if (user.password === password) {
            onLogin(user); // parent updates user
            // clear any previous network/local messages
            setMsg("");
            if (typeof setGlobalMsg === 'function') setGlobalMsg('Logged in!');
            // navigate to home after successful login
            navigate('/');
          } else {
            setMsg("Invalid credentials");
          }
        }
      } else {
        // Signup: check existence first
        // enforce password strength for signup
        if (!passwordRegex.test(password)) {
          return setMsg(
            'Password must be at least 8 characters and include upper-case, lower-case, number and special character.'
          );
        }

        const checkRes = await api.get(`/users`, { params: { username } });
        const existing = checkRes.data;
        if (existing.length > 0) {
          // user already exists
          setMsg("account already existed");
        } else {
          // create user but DO NOT auto-login. ask user to login.
          try {
            const res = await api.post(`/users`, { username, password });
            // created user (don't call onLogin)
            if (res.status >= 200 && res.status < 300) {
              setMsg("Signup successful. Please login with your new credentials.");
              setIsLogin(true);
              // keep username prefilling and clear password
              setPassword("");
            } else {
              setMsg("Signup failed");
            }
          } catch (err) {
            setMsg("Signup failed");
          }
        }
      }
    } catch (err) {
      setMsg("Network error");
    }
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    if (!forgotUsername || !forgotNewPassword) return setMsg("Enter username and new password");

    if (!passwordRegex.test(forgotNewPassword)) {
      return setMsg(
        'New password must be at least 8 characters and include upper-case, lower-case, number and special character.'
      );
    }

    const res = await api.get(`/users`, { params: { username: forgotUsername } });
    const users = res.data;
    if (users.length === 0) {
      setMsg("User not found");
      return;
    }
    const user = users[0];
    await api.patch(`/users/${user.id}`, { password: forgotNewPassword });
    setMsg("Password reset. Please login.");
    setForgotMode(false);
    setForgotUsername("");
    setForgotNewPassword("");
    setIsLogin(true);
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card shadow-sm">
        <div className="row g-0">
          <div className="col-md-5 auth-image-col d-none d-md-flex align-items-center justify-content-center">
            <div className="auth-image-brand">
              <h2>SR's Tech Arena</h2>
              <p className="lead">Secure account access</p>
            </div>
          </div>

          <div className="col-md-7">
            <div className="p-4 auth-form-col">
              {!forgotMode ? (
                <>
                  <h4 className="mb-3">{isLogin ? "Login" : "Signup"}</h4>
                  {msg && <div className="alert alert-info">{msg}</div>}
                  <form onSubmit={handleSubmit}>
                    <div className="mb-2">
                      <input
                        className="form-control form-control-lg"
                        placeholder="Username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                      />
                    </div>
                    <div className="mb-3">
                      <div className="input-group">
                        <input
                          className="form-control form-control-lg"
                          type={showPassword ? 'text' : 'password'}
                          placeholder="Password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                        />
                        <button
                          type="button"
                          className="btn btn-outline-secondary btn-lg"
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          onClick={() => setShowPassword((s) => !s)}
                        >
                          <i className={showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'}></i>
                        </button>
                      </div>
                    </div>

                    <div className="d-grid mb-2">
                      <button className="btn btn-primary btn-lg" type="submit">
                        {isLogin ? "Login" : "Create account"}
                      </button>
                    </div>

                    <div className="d-flex justify-content-between align-items-center">
                      <button
                        type="button"
                        className="btn btn-link p-0"
                        onClick={() => setIsLogin(!isLogin)}
                      >
                        {isLogin ? "Create an account" : "Have an account? Login"}
                      </button>

                      <button
                        type="button"
                        className="btn btn-link p-0"
                        onClick={() => {
                          setForgotMode(true);
                          setMsg("");
                        }}
                      >
                        Forgot password?
                      </button>
                    </div>
                  </form>
                </>
                  ) : (
                <>
                  <h4 className="mb-3">Reset Password</h4>
                  {msg && <div className="alert alert-info">{msg}</div>}
                  <form onSubmit={handleForgot}>
                    <div className="mb-2">
                      <input
                        className="form-control form-control-lg"
                        placeholder="Username"
                        value={forgotUsername}
                        onChange={(e) => setForgotUsername(e.target.value)}
                      />
                    </div>
                    <div className="mb-3">
                      <div className="input-group">
                        <input
                          className="form-control form-control-lg"
                          type={showForgotPassword ? 'text' : 'password'}
                          placeholder="New password"
                          value={forgotNewPassword}
                          onChange={(e) => setForgotNewPassword(e.target.value)}
                        />
                        <button
                          type="button"
                          className="btn btn-outline-secondary btn-lg"
                          aria-label={showForgotPassword ? 'Hide password' : 'Show password'}
                          onClick={() => setShowForgotPassword((s) => !s)}
                        >
                          <i className={showForgotPassword ? 'bi bi-eye-slash' : 'bi bi-eye'}></i>
                        </button>
                      </div>
                    </div>

                    <div className="d-flex gap-2">
                      <button className="btn btn-warning" type="submit">
                        Reset
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => {
                          setForgotMode(false);
                          setMsg("");
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
