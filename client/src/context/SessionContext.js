import React, { createContext, useContext, useState, useEffect } from 'react';
import { sendRequest } from '../utils/request';

const SessionContext = createContext(null);

export function SessionProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  async function refreshUser() {
    const token = localStorage.getItem('rankedge_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const profile = await sendRequest('/auth/me');
      setUser(profile);
    } catch (err) {
      localStorage.removeItem('rankedge_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refreshUser();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function saveSession(token, userObj) {
    localStorage.setItem('rankedge_token', token);
    setUser(userObj);
  }

  function clearSession() {
    localStorage.removeItem('rankedge_token');
    setUser(null);
  }

  return (
    <SessionContext.Provider value={{ user, loading, saveSession, clearSession, refreshUser }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  return useContext(SessionContext);
}
