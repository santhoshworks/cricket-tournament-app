import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuthStore } from '../src/store/authStore';

// Mock API client
jest.mock('../src/services/api/client', () => ({
  apiClient: {
    post: jest.fn(),
    get: jest.fn(),
    setAccessToken: jest.fn(),
  },
}));

import { apiClient } from '../src/services/api/client';

describe('E2E: Authentication Flow', () => {
  beforeEach(() => {
    // Clear store state
    useAuthStore.setState({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      loading: false,
      error: null,
    });

    // Clear mocks
    jest.clearAllMocks();
    (AsyncStorage.clear as jest.Mock).mockClear();
  });

  describe('User Registration', () => {
    it('should successfully register a new user', async () => {
      const mockUser = {
        id: '1',
        email: 'test@example.com',
        firstName: 'Test',
        lastName: 'User',
        role: 'user',
      };

      const mockResponse = {
        user: mockUser,
        accessToken: 'mock-access-token',
        refreshToken: 'mock-refresh-token',
      };

      (apiClient.post as jest.Mock).mockResolvedValueOnce({ data: mockResponse });

      const store = useAuthStore.getState();

      await store.register({
        email: 'test@example.com',
        password: 'Password123!',
        firstName: 'Test',
        lastName: 'User',
      });

      await waitFor(() => {
        const state = useAuthStore.getState();
        expect(state.isAuthenticated).toBe(true);
        expect(state.user).toEqual(mockUser);
        expect(state.accessToken).toBe('mock-access-token');
        expect(state.refreshToken).toBe('mock-refresh-token');
      });

      expect(apiClient.post).toHaveBeenCalledWith('/auth/register', {
        email: 'test@example.com',
        password: 'Password123!',
        firstName: 'Test',
        lastName: 'User',
      });
    });

    it('should handle registration errors', async () => {
      const errorMessage = 'Email already exists';
      (apiClient.post as jest.Mock).mockRejectedValueOnce({
        response: { data: { message: errorMessage } },
      });

      const store = useAuthStore.getState();

      await store.register({
        email: 'existing@example.com',
        password: 'Password123!',
        firstName: 'Test',
        lastName: 'User',
      });

      await waitFor(() => {
        const state = useAuthStore.getState();
        expect(state.isAuthenticated).toBe(false);
        expect(state.error).toBe(errorMessage);
      });
    });
  });

  describe('User Login', () => {
    it('should successfully log in a user', async () => {
      const mockUser = {
        id: '1',
        email: 'test@example.com',
        firstName: 'Test',
        lastName: 'User',
        role: 'user',
      };

      const mockResponse = {
        user: mockUser,
        accessToken: 'mock-access-token',
        refreshToken: 'mock-refresh-token',
      };

      (apiClient.post as jest.Mock).mockResolvedValueOnce({ data: mockResponse });

      const store = useAuthStore.getState();

      await store.login({
        email: 'test@example.com',
        password: 'Password123!',
      });

      await waitFor(() => {
        const state = useAuthStore.getState();
        expect(state.isAuthenticated).toBe(true);
        expect(state.user).toEqual(mockUser);
        expect(state.accessToken).toBe('mock-access-token');
      });

      expect(apiClient.setAccessToken).toHaveBeenCalledWith('mock-access-token');
    });

    it('should handle invalid credentials', async () => {
      const errorMessage = 'Invalid credentials';
      (apiClient.post as jest.Mock).mockRejectedValueOnce({
        response: { data: { message: errorMessage } },
      });

      const store = useAuthStore.getState();

      await store.login({
        email: 'test@example.com',
        password: 'WrongPassword',
      });

      await waitFor(() => {
        const state = useAuthStore.getState();
        expect(state.isAuthenticated).toBe(false);
        expect(state.error).toBe(errorMessage);
      });
    });

    it('should persist auth state to AsyncStorage', async () => {
      const mockResponse = {
        user: { id: '1', email: 'test@example.com', firstName: 'Test', lastName: 'User', role: 'user' },
        accessToken: 'mock-access-token',
        refreshToken: 'mock-refresh-token',
      };

      (apiClient.post as jest.Mock).mockResolvedValueOnce({ data: mockResponse });

      const store = useAuthStore.getState();
      await store.login({ email: 'test@example.com', password: 'Password123!' });

      await waitFor(() => {
        // Zustand persist middleware should have called AsyncStorage.setItem
        expect(AsyncStorage.setItem).toHaveBeenCalled();
      });
    });
  });

  describe('User Logout', () => {
    it('should successfully log out a user', async () => {
      // Set initial authenticated state
      useAuthStore.setState({
        user: { id: '1', email: 'test@example.com', firstName: 'Test', lastName: 'User', role: 'user' },
        accessToken: 'mock-access-token',
        refreshToken: 'mock-refresh-token',
        isAuthenticated: true,
      });

      const store = useAuthStore.getState();
      await store.logout();

      await waitFor(() => {
        const state = useAuthStore.getState();
        expect(state.isAuthenticated).toBe(false);
        expect(state.user).toBeNull();
        expect(state.accessToken).toBeNull();
        expect(state.refreshToken).toBeNull();
      });
    });

    it('should clear AsyncStorage on logout', async () => {
      useAuthStore.setState({
        user: { id: '1', email: 'test@example.com', firstName: 'Test', lastName: 'User', role: 'user' },
        isAuthenticated: true,
      });

      const store = useAuthStore.getState();
      await store.logout();

      await waitFor(() => {
        expect(AsyncStorage.removeItem).toHaveBeenCalled();
      });
    });
  });

  describe('Token Refresh', () => {
    it('should refresh access token when expired', async () => {
      const newAccessToken = 'new-access-token';
      (apiClient.post as jest.Mock).mockResolvedValueOnce({
        data: { accessToken: newAccessToken },
      });

      useAuthStore.setState({
        refreshToken: 'valid-refresh-token',
      });

      const store = useAuthStore.getState();
      await store.refreshAccessToken();

      await waitFor(() => {
        const state = useAuthStore.getState();
        expect(state.accessToken).toBe(newAccessToken);
      });

      expect(apiClient.post).toHaveBeenCalledWith('/auth/refresh', {
        refreshToken: 'valid-refresh-token',
      });
    });

    it('should logout if refresh token is invalid', async () => {
      (apiClient.post as jest.Mock).mockRejectedValueOnce({
        response: { status: 401 },
      });

      useAuthStore.setState({
        user: { id: '1', email: 'test@example.com', firstName: 'Test', lastName: 'User', role: 'user' },
        refreshToken: 'invalid-refresh-token',
        isAuthenticated: true,
      });

      const store = useAuthStore.getState();
      await store.refreshAccessToken();

      await waitFor(() => {
        const state = useAuthStore.getState();
        expect(state.isAuthenticated).toBe(false);
        expect(state.user).toBeNull();
      });
    });
  });

  describe('Auth State Persistence', () => {
    it('should restore auth state from AsyncStorage on app start', async () => {
      const storedState = JSON.stringify({
        state: {
          user: { id: '1', email: 'test@example.com', firstName: 'Test', lastName: 'User', role: 'user' },
          accessToken: 'stored-token',
          refreshToken: 'stored-refresh',
          isAuthenticated: true,
        },
        version: 0,
      });

      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(storedState);

      // Simulate store initialization (this happens automatically with Zustand persist)
      const store = useAuthStore.getState();

      await waitFor(() => {
        expect(AsyncStorage.getItem).toHaveBeenCalledWith('auth-storage');
      });
    });
  });
});
