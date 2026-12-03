import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { apiClient, AUTH_TOKEN_KEY, AUTH_USER_KEY } from '@/services/api';
import type { Address, User } from '@/types';
import toast from 'react-hot-toast';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<User | null>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateProfile: (name: string) => Promise<boolean>;
  addAddress: (address: Omit<Address, 'id'>) => Promise<boolean>;
  updateAddress: (addressId: string, address: Partial<Address>) => Promise<boolean>;
  deleteAddress: (addressId: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(AUTH_TOKEN_KEY));
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem(AUTH_USER_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return null;
      }
    }
    return null;
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function checkSession() {
      if (!token) {
        setIsLoading(false);
        return;
      }
      try {
        const res = await apiClient.get('/auth/me');
        if (res.data.success && res.data.user) {
          setUser(res.data.user);
          localStorage.setItem(AUTH_USER_KEY, JSON.stringify(res.data.user));
        }
      } catch {
        setToken(null);
        setUser(null);
        localStorage.removeItem(AUTH_TOKEN_KEY);
        localStorage.removeItem(AUTH_USER_KEY);
      } finally {
        setIsLoading(false);
      }
    }
    checkSession();
  }, [token]);

  const login = async (email: string, password: string): Promise<User | null> => {
    setIsLoading(true);
    const cleanEmail = email.toLowerCase().trim();
    try {
      const res = await apiClient.post('/auth/login', { email: cleanEmail, password });
      if (res.data.success && res.data.user) {
        setToken(res.data.token);
        setUser(res.data.user);
        localStorage.setItem(AUTH_TOKEN_KEY, res.data.token);
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(res.data.user));
        toast.success(`Welcome back, ${res.data.user.name.split(' ')[0]}!`);
        return res.data.user;
      }
      toast.error(res.data.message || 'Login failed');
      return null;
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      const msg = axiosErr.response?.data?.message || 'Invalid email or password.';
      toast.error(msg);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const res = await apiClient.post('/auth/register', { name, email, password });
      if (res.data.success) {
        setToken(res.data.token);
        setUser(res.data.user);
        localStorage.setItem(AUTH_TOKEN_KEY, res.data.token);
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(res.data.user));
        toast.success('Account created successfully!');
        return true;
      }
      toast.error(res.data.message || 'Registration failed');
      return false;
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      toast.error(axiosErr.response?.data?.message || 'Could not create account.');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
    toast.success('Signed out.');
  };

  const updateProfile = async (name: string): Promise<boolean> => {
    if (!user) return false;
    try {
      const res = await apiClient.put('/auth/profile', { name });
      if (res.data.success) {
        const updated = { ...user, name: name.trim() };
        setUser(updated);
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(updated));
        toast.success('Profile updated.');
        return true;
      }
      return false;
    } catch {
      toast.error('Failed to update profile.');
      return false;
    }
  };

  const addAddress = async (newAddressData: Omit<Address, 'id'>): Promise<boolean> => {
    if (!user) return false;
    try {
      const res = await apiClient.post('/users/addresses', newAddressData);
      if (res.data.success) {
        const updated = { ...user, addresses: res.data.addresses };
        setUser(updated);
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(updated));
        toast.success('Address added.');
        return true;
      }
      return false;
    } catch {
      toast.error('Failed to add address.');
      return false;
    }
  };

  const updateAddress = async (addressId: string, updates: Partial<Address>): Promise<boolean> => {
    if (!user) return false;
    try {
      const res = await apiClient.put(`/users/addresses/${addressId}`, updates);
      if (res.data.success) {
        const updated = { ...user, addresses: res.data.addresses };
        setUser(updated);
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(updated));
        toast.success('Address updated.');
        return true;
      }
      return false;
    } catch {
      toast.error('Failed to update address.');
      return false;
    }
  };

  const deleteAddress = async (addressId: string): Promise<boolean> => {
    if (!user) return false;
    try {
      const res = await apiClient.delete(`/users/addresses/${addressId}`);
      if (res.data.success) {
        const updated = { ...user, addresses: res.data.addresses };
        setUser(updated);
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(updated));
        toast.success('Address removed.');
        return true;
      }
      return false;
    } catch {
      toast.error('Failed to delete address.');
      return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        isLoading,
        login,
        register,
        logout,
        updateProfile,
        addAddress,
        updateAddress,
        deleteAddress,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
