import { create } from "zustand";

const useAuthStore = create((set) => ({
    user: JSON.parse(localStorage.getItem("user")) || null,
    token: localStorage.getItem("token") || null,

    setAuth: (user, token) => {
        localStorage.setItem("user", JSON.stringify(user));
        localStorage.setItem("token", token);
        set({ user, token });
    },

    logout: () => {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        set({ user: null, token: null });
    },

    updateUser: (userData) => {
        const updated = { ...JSON.parse(localStorage.getItem("user")), ...userData };
        localStorage.setItem("user", JSON.stringify(updated));
        set({ user: updated });
    },
}));

export default useAuthStore;
