import { create } from "zustand";

const useThemeStore = create((set) => ({
    theme: localStorage.getItem("pf-theme") || "light",
    toggleTheme: () =>
        set((state) => {
            const next = state.theme === "light" ? "dark" : "light";
            localStorage.setItem("pf-theme", next);
            document.documentElement.setAttribute("data-theme", next);
            return { theme: next };
        }),
    initTheme: () => {
        const saved = localStorage.getItem("pf-theme") || "light";
        document.documentElement.setAttribute("data-theme", saved);
        return saved;
    },
}));

export default useThemeStore;
