import React, { createContext, useContext, useState, useEffect } from 'react';
import { sendRequest } from '../utils/request';

const SessionContext = createContext(null);

export function SessionProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  async function refreshUser() {
    const token = sessionStorage.getItem('rankedge_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const profile = await sendRequest('/auth/me');
      setUser(profile);
    } catch (err) {
      sessionStorage.removeItem('rankedge_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refreshUser();
  }, []);

  function saveSession(token, userObj) {
    sessionStorage.setItem('rankedge_token', token);
    setUser(userObj);
  }

  function clearSession() {
    sessionStorage.removeItem('rankedge_token');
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
