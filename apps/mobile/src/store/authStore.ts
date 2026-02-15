import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { UserSummary, LoginDto, RegisterDto } from '@cricket/shared-types';
import { authApi, apiClient } from '@/services/api';
import { storage } from './storage';
import { AsyncState, createAsyncState } from './types';

interface AuthState extends AsyncState {
  user: UserSummary | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;

  // Actions
  login: (credentials: LoginDto) => Promise<void>;
  register: (data: RegisterDto) => Promise<void>;
  logout: () => Promise<void>;
  refreshAccessToken: () => Promise<void>;
  setUser: (user: UserSummary | null) => void;
  reset: () => void;
}

const initialState = {
  ...createAsyncState(),
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      ...initialState,

      login: async (credentials) => {
        try {
          set({ loading: true, error: null });

          const response = await authApi.login(credentials);

          // Update API client with new token
          apiClient.setAccessToken(response.accessToken);

          set({
            user: response.user,
            accessToken: response.accessToken,
            refreshToken: response.refreshToken,
            isAuthenticated: true,
            loading: false,
          });
        } catch (error: any) {
          set({
            loading: false,
            error: error.message || 'Login failed',
            isAuthenticated: false,
          });
          throw error;
        }
      },

      register: async (data) => {
        try {
          set({ loading: true, error: null });

          const response = await authApi.register(data);

          // Update API client with new token
          apiClient.setAccessToken(response.accessToken);

          set({
            user: response.user,
            accessToken: response.accessToken,
            refreshToken: response.refreshToken,
            isAuthenticated: true,
            loading: false,
          });
        } catch (error: any) {
          set({
            loading: false,
            error: error.message || 'Registration failed',
            isAuthenticated: false,
          });
          throw error;
        }
      },

      logout: async () => {
        try {
          await authApi.logout();
        } catch (error) {
          // Ignore logout errors
          console.error('Logout error:', error);
        } finally {
          // Clear state regardless of API call success
          apiClient.setAccessToken(null);
          set({
            ...initialState,
          });
        }
      },

      refreshAccessToken: async () => {
        const { refreshToken } = get();
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        try {
          const response = await authApi.refreshToken(refreshToken);

          // Update API client with new token
          apiClient.setAccessToken(response.accessToken);

          set({
            accessToken: response.accessToken,
            refreshToken: response.refreshToken,
            user: response.user,
          });
        } catch (error) {
          // If refresh fails, logout
          get().logout();
          throw error;
        }
      },

      setUser: (user) => set({ user }),

      reset: () => {
        apiClient.setAccessToken(null);
        set(initialState);
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => storage),
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

// Hydrate API client with stored token on app start
useAuthStore.subscribe((state) => {
  if (state.accessToken) {
    apiClient.setAccessToken(state.accessToken);
  }
});
