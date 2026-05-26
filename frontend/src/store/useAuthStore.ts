import { create } from 'zustand';
import api from '../lib/axios';
import { User } from '../types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  register: (name: string, email: string, password: string) => Promise<User>;
  login: (email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<User | null>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => {
  // Bind standard browser event listener for session expirations
  if (typeof window !== 'undefined') {
    window.addEventListener('auth-unauthorized', () => {
      set({ user: null, isAuthenticated: false, error: null });
    });
  }

  return {
    user: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,

    register: async (name, email, password) => {
      set({ isLoading: true, error: null });
      try {
        const response = await api.post<User>('/auth/register', { name, email, password });
        const user = response.data;
        set({ user, isAuthenticated: true, isLoading: false });
        return user;
      } catch (err: any) {
        const errMsg = err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Registration failed';
        set({ error: errMsg, isLoading: false });
        throw new Error(errMsg);
      }
    },

    login: async (email, password) => {
      set({ isLoading: true, error: null });
      try {
        const response = await api.post<User>('/auth/login', { email, password });
        const user = response.data;
        set({ user, isAuthenticated: true, isLoading: false });
        return user;
      } catch (err: any) {
        const errMsg = err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Authentication failed';
        set({ error: errMsg, isLoading: false });
        throw new Error(errMsg);
      }
    },

    logout: async () => {
      set({ isLoading: true, error: null });
      try {
        await api.post('/auth/logout');
        set({ user: null, isAuthenticated: false, isLoading: false });
      } catch (err: any) {
        // Even if the server logs error, we wipe out state locally to ensure safety
        set({ user: null, isAuthenticated: false, isLoading: false });
      }
    },

    checkAuth: async () => {
      set({ isLoading: true, error: null });
      try {
        const response = await api.get<User>('/auth/me');
        const user = response.data;
        set({ user, isAuthenticated: true, isLoading: false });
        return user;
      } catch (err: any) {
        // Safe rejection during hydration is expected when not logged in
        set({ user: null, isAuthenticated: false, isLoading: false });
        return null;
      }
    },

    clearError: () => set({ error: null }),
  };
});
