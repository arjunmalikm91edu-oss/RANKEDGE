import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { SessionProvider, useSession } from './context/SessionContext';

import Topbar from './components/Topbar';
import AlertToast from './components/AlertToast';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import SemestersPage from './pages/SemestersPage';
import SimulatorPage from './pages/SimulatorPage';

function PrivateRoute({ children }) {
  const { user, loading } = useSession();
  if (loading) return <div className="loading-box">Loading RankEdge...</div>;
  return user ? children : <Navigate to="/login" replace />;
}

function MainLayout() {
  const { user } = useSession();
  const [toast, setToast] = useState('');

  function triggerToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 3800);
  }

  return (
    <div className="app-wrapper">
      {user && <Topbar />}
      <main className="main-area">
        <AlertToast message={toast} onClose={() => setToast('')} />
        <Routes>
          <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
          <Route path="/dashboard" element={<PrivateRoute><DashboardPage onToast={triggerToast} /></PrivateRoute>} />
          <Route path="/semesters" element={<PrivateRoute><SemestersPage onToast={triggerToast} /></PrivateRoute>} />
          <Route path="/simulator" element={<PrivateRoute><SimulatorPage onToast={triggerToast} /></PrivateRoute>} />
          <Route path="*" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <SessionProvider>
      <BrowserRouter>
        <MainLayout />
      </BrowserRouter>
    </SessionProvider>
  );
}
