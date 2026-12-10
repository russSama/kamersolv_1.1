import { useCallback, useEffect, useState } from 'react';
import { apiRequest, clearApiToken, getApiToken, saveApiToken } from '../services/api';

export function useAuth() {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      const token = getApiToken();
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await apiRequest('/me');
        if (active) setCurrentUser(response.user);
      } catch (error) {
        if (error.status === 401) clearApiToken();
        if (active && error.status === 401) setCurrentUser(null);
      } finally {
        if (active) setLoading(false);
      }
    };

    restoreSession();
    return () => { active = false; };
  }, []);

  const authenticate = useCallback(async (path, credentials) => {
    try {
      const response = await apiRequest(path, {
        method: 'POST',
        body: { ...credentials, device_name: 'kamersolve-web' },
        authenticated: false,
      });
      saveApiToken(response.token);
      setCurrentUser(response.user);
      return { ok: true, user: response.user };
    } catch (error) {
      return { ok: false, message: error.message || 'La connexion a échoué.' };
    }
  }, []);

  const login = useCallback((email, password) => (
    authenticate('/login', { email, password })
  ), [authenticate]);

  const signup = useCallback((name, email, password) => (
    authenticate('/register', { name, email, password })
  ), [authenticate]);

  const logout = useCallback(async () => {
    let result = { ok: true };
    try {
      if (getApiToken()) await apiRequest('/logout', { method: 'POST' });
    } catch (error) {
      result = { ok: false, message: error.message || 'La déconnexion du serveur a échoué.' };
    } finally {
      clearApiToken();
      setCurrentUser(null);
    }
    return result;
  }, []);

  return { currentUser, loading, login, signup, logout };
}
