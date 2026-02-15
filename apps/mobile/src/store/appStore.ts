import { create } from 'zustand';

interface AppState {
  isInitialized: boolean;
  orgSlug: string | null;
  setOrgSlug: (slug: string) => void;
  setInitialized: (initialized: boolean) => void;
  reset: () => void;
}

const initialState = {
  isInitialized: false,
  orgSlug: null,
};

export const useAppStore = create<AppState>((set) => ({
  ...initialState,
  setOrgSlug: (slug) => set({ orgSlug: slug }),
  setInitialized: (initialized) => set({ isInitialized: initialized }),
  reset: () => set(initialState),
}));
