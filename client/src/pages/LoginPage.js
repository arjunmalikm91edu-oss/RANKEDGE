import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { sendRequest } from '../utils/request';
import { useSession } from '../context/SessionContext';

const BRANCH_OPTIONS = ['CSE-DS', 'CSE', 'IT', 'ECE', 'ME'];

function isValidDotComEmail(email) {
  return /^[^\s@]+@[^\s@]+\.com$/.test(email);
}

export default function LoginPage() {
  const [tab, setTab] = useState('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [branch, setBranch] = useState('CSE-DS');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const { saveSession } = useSession();
  const navigate = useNavigate();

  async function handleFormSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const cleanEmail = email.trim();
    if (!isValidDotComEmail(cleanEmail)) {
      setError('Email must be a valid .com address (e.g. student@gmail.com). Endings like .123 or .abc are not allowed.');
      return;
    }

    setBusy(true);

    try {
      if (tab === 'register') {
        const data = await sendRequest('/auth/register', {
          method: 'POST',
          body: JSON.stringify({
            username: username.trim(),
            email: cleanEmail,
            password,
            branch
          })
        });

        setTab('login');
        setPassword('');
        setSuccessMsg(data.message || 'Registration successful! Please log in to continue.');
      } else {
        const data = await sendRequest('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email: cleanEmail, password })
        });

        saveSession(data.token, data.user);
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDemoLogin() {
    setError('');
    setSuccessMsg('');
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
            onClick={() => { setTab('login'); setError(''); setSuccessMsg(''); }}
          >
            Login
          </button>
          <button
            type="button"
            className={tab === 'register' ? 'switch-btn active' : 'switch-btn'}
            onClick={() => { setTab('register'); setError(''); setSuccessMsg(''); }}
          >
            Register
          </button>
        </div>

        {error && <div className="form-error">{error}</div>}
        {successMsg && (
          <div style={{
            background: '#dcfce7',
            border: '1px solid #86efac',
            color: '#166534',
            padding: '9px 12px',
            borderRadius: '7px',
            fontSize: '0.85rem',
            marginBottom: '14px',
            fontWeight: 600
          }}>
            {successMsg}
          </div>
        )}

        <form onSubmit={handleFormSubmit} className="stacked-form" noValidate>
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
            <label>Email (.com required)</label>
            <input
              type="email"
              placeholder="student@gmail.com"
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
