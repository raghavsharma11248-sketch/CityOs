/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from 'react';
import { api } from '../services/mockApi';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  // App start pe localStorage check karo — Remember Me ke liye
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('cityos_user');
    if (savedUser) {
      try {
        return JSON.parse(savedUser);
      } catch {
        return null;
      }
    }
    return null;
  });

  // Async login via Mock API
  const login = async (email, password, rememberMe = false) => {
    try {
      const userData = await api.auth.login(email, password);
      setUser(userData);

      if (rememberMe) {
        localStorage.setItem('cityos_user', JSON.stringify(userData));
      }

      return { success: true, role: userData.role };
    } catch (err) {
      return { success: false, error: err.message || 'Authentication failed.' };
    }
  };

  // Logout — state aur localStorage dono clear karo
  const logout = () => {
    setUser(null);
    localStorage.removeItem('cityos_user');
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook — easy use ke liye
export const useAuth = () => useContext(AuthContext);
