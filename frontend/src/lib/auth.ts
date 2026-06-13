import jwt from 'jsonwebtoken';

const TOKEN_KEY = 'admin_token';

export const setToken = (token: string) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(TOKEN_KEY, token);
  }
};

export const getToken = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem(TOKEN_KEY);
  }
  return null;
};

export const removeToken = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(TOKEN_KEY);
  }
};

export const isAuthenticated = (): boolean => {
  const token = getToken();
  if (!token) return false;

  try {
    const decoded = jwt.decode(token) as any;
    if (!decoded) return false;
    return decoded.exp * 1000 > Date.now();
  } catch {
    return false;
  }
};

export const getAdminData = () => {
  const token = getToken();
  if (!token) return null;

  try {
    const decoded = jwt.decode(token) as any;
    return {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
    };
  } catch {
    return null;
  }
};
