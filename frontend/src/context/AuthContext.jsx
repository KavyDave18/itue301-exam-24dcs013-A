import { createContext, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);

function readStoredAuth() {
  try {
    const raw = localStorage.getItem('swiftparcel-auth');
    if (!raw) return { customer: null, token: null, role: null };
    const parsed = JSON.parse(raw);
    return {
      customer: parsed.customer || null,
      token: parsed.token || null,
      role: parsed.role || parsed.customer?.role || null
    };
  } catch {
    return { customer: null, token: null, role: null };
  }
}

export function AuthProvider({ children }) {
  const stored = readStoredAuth();
  const [customer, setCustomer] = useState(stored.customer);
  const [token, setToken] = useState(stored.token);
  const [role, setRole] = useState(stored.role);

  const login = (nextCustomer, nextToken) => {
    const nextRole = nextCustomer?.role || null;
    setCustomer(nextCustomer);
    setToken(nextToken);
    setRole(nextRole);
    localStorage.setItem(
      'swiftparcel-auth',
      JSON.stringify({ customer: nextCustomer, token: nextToken, role: nextRole })
    );
  };

  const logout = () => {
    setCustomer(null);
    setToken(null);
    setRole(null);
    localStorage.removeItem('swiftparcel-auth');
  };

  const value = useMemo(
    () => ({ customer, token, role, login, logout }),
    [customer, token, role]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
