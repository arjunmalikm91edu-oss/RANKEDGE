import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { sendRequest } from '../utils/request';
import { useSession } from '../context/SessionContext';

const BRANCH_OPTIONS = ['CSE-DS', 'CSE', 'IT', 'ECE', 'ME'];

export default function LoginPage() {
  const [tab, setTab] = useState('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [branch, setBranch] = useState('CSE-DS');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const { saveSession } = useSession();
  const navigate = useNavigate();

  async function handleFormSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);

    try {
      const endpoint = tab === 'login' ? '/auth/login' : '/auth/register';
      const body = tab === 'login'
        ? { email: email.trim(), password }
        : { username: username.trim(), email: email.trim(), password, branch };

      const data = await sendRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify(body)
      });

      saveSession(data.token, data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDemoLogin() {
    setError('');
    setBusy(true);
    try {
      const data = await sendRequest('/auth/demo', { method: 'POST' });
      saveSession(data.token, data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login-screen">
      <div className="login-card-clean">
        <div className="login-header">
          <div className="login-brand">Rank<span>Edge</span></div>
          <p className="login-sub">AKTU Engineering CGPA &amp; Academic Planner</p>
        </div>

        <div className="login-tabs">
          <button
            type="button"
            className={tab === 'login' ? 'switch-btn active' : 'switch-btn'}
            onClick={() => { setTab('login'); setError(''); }}
          >
            Login
          </button>
          <button
            type="button"
            className={tab === 'register' ? 'switch-btn active' : 'switch-btn'}
            onClick={() => { setTab('register'); setError(''); }}
          >
            Register
          </button>
        </div>

        {error && <div className="form-error">{error}</div>}

        <form onSubmit={handleFormSubmit} className="stacked-form">
          {tab === 'register' && (
            <div className="field-block">
              <label>Username</label>
              <input
                type="text"
                placeholder="Choose a unique username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
          )}

          <div className="field-block">
            <label>Email</label>
            <input
              type="email"
              placeholder="student@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="field-block">
            <label>Password</label>
            <input
              type="password"
              placeholder="Minimum 4 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {tab === 'register' && (
            <div className="field-block">
              <label>Branch</label>
              <select value={branch} onChange={(e) => setBranch(e.target.value)}>
                {BRANCH_OPTIONS.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
          )}

          <button type="submit" className="btn-teal full-btn" disabled={busy}>
            {busy ? 'Please wait...' : tab === 'login' ? 'Login' : 'Create Account'}
          </button>
        </form>

        <div className="or-sep"><span>or</span></div>

        <button type="button" className="btn-outline full-btn" onClick={handleDemoLogin} disabled={busy}>
          Demo Login
        </button>
        <p className="demo-creds">demo@rankedge.app / demo123</p>
      </div>
    </div>
  );
}
