import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { SessionProvider, useSession } from './context/SessionContext';
import Navbar from './components/Navbar';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import SemestersPage from './pages/SemestersPage';
import SimulatorPage from './pages/SimulatorPage';

function ProtectedRoute({ children }) {
  const { user, loading } = useSession();
  if (loading) {
    return <div className="page-container"><p className="muted-text">Loading session...</p></div>;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return (
    <>
      <Navbar />
      {children}
    </>
  );
}

function PublicOnlyRoute({ children }) {
  const { user, loading } = useSession();
  if (loading) {
    return <div className="page-container"><p className="muted-text">Loading...</p></div>;
  }
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

export default function App() {
  return (
    <SessionProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<PublicOnlyRoute><LoginPage /></PublicOnlyRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/semesters" element={<ProtectedRoute><SemestersPage /></ProtectedRoute>} />
          <Route path="/simulator" element={<ProtectedRoute><SimulatorPage /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </SessionProvider>
  );
}
