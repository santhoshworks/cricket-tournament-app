import { StateCreator } from 'zustand';

// Base store slice type
export type StoreSlice<T> = StateCreator<T>;

// Async action state
export interface AsyncState {
  loading: boolean;
  error: string | null;
}

// Helper to create initial async state
export const createAsyncState = (): AsyncState => ({
  loading: false,
  error: null,
});
