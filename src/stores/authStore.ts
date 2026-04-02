import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import api from "@/lib/api";
import type { ProfileDto } from "@/types";

interface TokenResponse {
  token?: string;
  Token?: string;
  accessToken?: string;
  access_token?: string;
}

interface AuthState {
  token: string | null;
  profile: ProfileDto | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName: string) => Promise<void>;
  fetchProfile: () => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      profile: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email, password) => {
        set({ isLoading: true });
        try {
          const res = await api.post("/identity/login", { email, password });
          const data: string | TokenResponse = res.data;

          let tk: string | null = null;
          if (typeof data === "string") {
            tk = data;
          } else if (data && typeof data === "object") {
            tk = data.token ?? data.Token ?? data.accessToken ?? data.access_token ?? null;
          }
          if (!tk) throw new Error("No token received");
          tk = tk.replace(/^["']|["']$/g, "").trim();

          set({ token: tk, isAuthenticated: true, isLoading: false });
          await get().fetchProfile();
        } catch (e) {
          set({ isLoading: false, token: null, isAuthenticated: false });
          throw e;
        }
      },

      register: async (email, password, fullName) => {
        set({ isLoading: true });
        try {
          await api.post("/identity/register", { email, password, fullName });
          set({ isLoading: false });
        } catch (e) {
          set({ isLoading: false });
          throw e;
        }
      },

      fetchProfile: async () => {
        try {
          const { data } = await api.get("/identity/profile");
          set({ profile: data });
        } catch {
          /* ignore */
        }
      },

      logout: () => set({ token: null, profile: null, isAuthenticated: false, isLoading: false }),
    }),
    {
      name: "nex-auth",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ token: s.token, isAuthenticated: s.isAuthenticated, profile: s.profile }),
    }
  )
);