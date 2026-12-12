
import { create } from "zustand";
import type { User } from "../types/auth.types";

interface AuthStore {
  user: User | null;
  isInitialized: boolean;
  setUser: (user: User | null) => void;
  setInitialized: (value: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  isInitialized: false,

  setUser: (user) => set({ user }),

  setInitialized: (value) =>
    set({ isInitialized: value }),

  logout: () =>
    set({ user: null, isInitialized: true }),
}));
