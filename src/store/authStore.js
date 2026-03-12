import { create } from "zustand";
import { persist } from "zustand/middleware";
import api from "@/lib/api";

const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,

      async login(email, password) {
        const { data } = await api.post("/auth/login/", { email, password });
        localStorage.setItem("access_token", data.access);
        localStorage.setItem("refresh_token", data.refresh);
        set({ user: data.user, isAuthenticated: true });
      },

      logout() {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        set({ user: null, isAuthenticated: false });
      },

      setUser(user) {
        set({ user, isAuthenticated: !!user });
      },
    }),
    { name: "shajkotha-auth", partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }) }
  )
);

export default useAuthStore;
