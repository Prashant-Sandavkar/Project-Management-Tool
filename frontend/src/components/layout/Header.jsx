import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import useAuthStore from "../../store/authStore";
import useThemeStore from "../../store/themeStore";
import SearchModal from "../common/SearchModal";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBars, faMagnifyingGlass, faSun, faMoon } from "@fortawesome/free-solid-svg-icons";

export default function Header({ onToggleSidebar }) {
    const location = useLocation();
    const navigate = useNavigate();
    const { user } = useAuthStore();
    const { theme, toggleTheme } = useThemeStore();
    const [searchOpen, setSearchOpen] = useState(false);

    // Ctrl+K shortcut
    useEffect(() => {
        const handler = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === "k") {
                e.preventDefault();
                setSearchOpen((prev) => !prev);
            }
        };
        document.addEventListener("keydown", handler);
        return () => document.removeEventListener("keydown", handler);
    }, []);

    const getTitle = () => {
        if (location.pathname === "/dashboard") return "Dashboard";
        if (location.pathname === "/analytics") return "Analytics";
        if (location.pathname === "/profile") return "Profile";
        if (location.pathname === "/settings") return "Settings";
        if (location.pathname === "/activity") return "Activity";
        if (location.pathname.startsWith("/project/")) return "Project";
        return "ProjectFlow";
    };

    const getInitials = (name) => {
        if (!name) return "?";
        return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
    };

    return (
        <>
            <header className="header">
                <div className="header-left">
                    <button className="header-menu-btn" onClick={onToggleSidebar} title="Toggle menu">
                        <FontAwesomeIcon icon={faBars} />
                    </button>
                    <h2 className="header-title">{getTitle()}</h2>
                </div>
                <div className="header-actions">
                    <button className="header-search-btn" onClick={() => setSearchOpen(true)} title="Search (Ctrl+K)">
                        <FontAwesomeIcon icon={faMagnifyingGlass} />
                        <span className="header-search-text">Search...</span>
                        <kbd className="header-search-kbd">⌘K</kbd>
                    </button>

                    <span className="header-date">
                        {new Date().toLocaleDateString("en-US", {
                            weekday: "long",
                            month: "long",
                            day: "numeric",
                            year: "numeric",
                        })}
                    </span>

                    <button
                        className="header-icon-btn"
                        onClick={toggleTheme}
                        title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
                    >
                        <FontAwesomeIcon icon={theme === "light" ? faMoon : faSun} />
                    </button>

                    <div className="header-profile" onClick={() => navigate("/profile")}>
                        <div className="header-avatar">{getInitials(user?.name)}</div>
                        <div className="header-profile-info">
                            <span className="header-profile-name">{user?.name}</span>
                            <span className="header-profile-role">{user?.role}</span>
                        </div>
                    </div>
                </div>
            </header>
            <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
        </>
    );
}
