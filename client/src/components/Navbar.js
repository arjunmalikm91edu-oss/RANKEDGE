import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useSession } from '../context/SessionContext';

export default function Navbar() {
  const { user, clearSession } = useSession();
  const navigate = useNavigate();

  function handleLogout() {
    clearSession();
    navigate('/login');
  }

  return (
    <header className="top-navbar">
      <div className="nav-inner">
        <div className="nav-brand" onClick={() => navigate('/dashboard')}>
          Rank<span>Edge</span>
        </div>

        <nav className="nav-links">
          <NavLink to="/dashboard" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
            Dashboard
          </NavLink>
          <NavLink to="/semesters" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
            Semesters
          </NavLink>
          <NavLink to="/simulator" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
            Simulator
          </NavLink>
        </nav>

        <div className="nav-right">
          {user && (
            <div className="user-pill">
              <span className="user-name">{user.username}</span>
              <span className="branch-tag">{user.branch}</span>
            </div>
          )}
          <button type="button" className="btn-logout" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
