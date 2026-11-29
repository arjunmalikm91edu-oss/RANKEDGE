import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useSession } from '../context/SessionContext';

export default function Topbar() {
  const { user, clearSession } = useSession();
  const navigate = useNavigate();

  function handleLogout() {
    clearSession();
    navigate('/login');
  }

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="topbar-brand" onClick={() => navigate('/dashboard')}>
          <span className="brand-dot" />
          <span className="brand-name">Rank<span>Edge</span></span>
        </div>

        <nav className="topbar-nav">
          <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'nav-pill active' : 'nav-pill'}>
            Dashboard
          </NavLink>
          <NavLink to="/semesters" className={({ isActive }) => isActive ? 'nav-pill active' : 'nav-pill'}>
            Semesters
          </NavLink>
          <NavLink to="/simulator" className={({ isActive }) => isActive ? 'nav-pill active' : 'nav-pill'}>
            Simulator
          </NavLink>
        </nav>

        <div className="topbar-user">
          <div className="user-chip">
            <span className="user-chip-name">{user?.username}</span>
            <span className="user-chip-branch">{user?.branch}</span>
          </div>
          <button type="button" className="btn-logout-sm" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
