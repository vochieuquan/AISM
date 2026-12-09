/* eslint react-refresh/only-export-components: off */
import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { apiFetch } from '../lib/api';

const AuthContext = createContext(null);

const readToken = () => {
  try {
    return localStorage.getItem('adminToken') || null;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(readToken);
  const [error, setError] = useState(null);

  const loginAdmin = useCallback(async (username, password) => {
    setError(null);
    try {
      const response = await apiFetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success || !data.token) {
        setError(data.message || 'Tài khoản hoặc mật khẩu không hợp lệ.');
        return false;
      }

      try {
        localStorage.setItem('adminToken', data.token);
      } catch {
        setError('Không thể lưu phiên đăng nhập trên trình duyệt này.');
        return false;
      }
      setToken(data.token);
      return true;
    } catch {
      setError('Không thể kết nối tới cửa hàng. Vui lòng thử lại.');
      return false;
    }
  }, []);

  const logoutAdmin = useCallback(() => {
    try {
      localStorage.removeItem('adminToken');
    } catch {
      // Clear in-memory authentication even when browser storage is unavailable.
    }
    setToken(null);
    setError(null);
  }, []);

  const getAuthHeader = useCallback(() => (
    token ? { Authorization: `Bearer ${token}` } : {}
  ), [token]);

  const value = useMemo(() => ({
    token,
    isAuthenticated: Boolean(token),
    error,
    login: loginAdmin,
    logout: logoutAdmin,
    getAuthHeader,
  }), [token, error, loginAdmin, logoutAdmin, getAuthHeader]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
