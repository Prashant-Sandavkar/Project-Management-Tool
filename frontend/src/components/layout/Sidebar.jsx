import { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import useAuthStore from "../../store/authStore";
import api from "../../api/axios";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRightFromBracket, faXmark } from "@fortawesome/free-solid-svg-icons";

export default function Sidebar({ isOpen, onClose }) {
    const { user, logout } = useAuthStore();
    const navigate = useNavigate();
    const [projects, setProjects] = useState([]);

    useEffect(() => {
        fetchProjects();
    }, []);

    const fetchProjects = async () => {
        try {
            const { data } = await api.get("/projects");
            setProjects(data);
        } catch (err) {
            console.error("Failed to fetch projects");
        }
    };

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const handleNavClick = () => {
        onClose?.();
    };

    const getInitials = (name) => {
        if (!name) return "?";
        return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
    };

    return (
        <aside className={`sidebar ${isOpen ? "sidebar--open" : ""}`}>
            <div className="sidebar-header">
                <div className="sidebar-logo">
                    <div className="sidebar-logo-icon">P</div>
                    <span className="sidebar-logo-text">ProjectFlow</span>
                </div>
                <button className="sidebar-close-btn" onClick={onClose} title="Close sidebar">
                    <FontAwesomeIcon icon={faXmark} />
                </button>
            </div>

            <nav className="sidebar-nav">
                <div className="sidebar-section-title">Menu</div>

                <NavLink to="/dashboard" onClick={handleNavClick} className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}>
                    <span className="sidebar-link-icon">📊</span>
                    Dashboard
                </NavLink>

                <NavLink to="/analytics" onClick={handleNavClick} className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}>
                    <span className="sidebar-link-icon">📈</span>
                    Analytics
                </NavLink>

                <NavLink to="/profile" onClick={handleNavClick} className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}>
                    <span className="sidebar-link-icon">👤</span>
                    Profile
                </NavLink>

                <NavLink to="/activity" onClick={handleNavClick} className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}>
                    <span className="sidebar-link-icon">📋</span>
                    Activity
                </NavLink>

                <NavLink to="/settings" onClick={handleNavClick} className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}>
                    <span className="sidebar-link-icon">⚙️</span>
                    Settings
                </NavLink>

                <div className="sidebar-section-title">Projects</div>

                {projects.map((project) => (
                    <NavLink
                        key={project._id}
                        to={`/project/${project._id}`}
                        onClick={handleNavClick}
                        className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
                    >
                        <span className="sidebar-project-dot" style={{ background: project.color || "#f97316" }} />
                        {project.name}
                    </NavLink>
                ))}

                <button className="sidebar-link" onClick={() => { navigate("/dashboard"); handleNavClick(); }} style={{ marginTop: "4px" }}>
                    <span className="sidebar-link-icon">＋</span>
                    New Project
                </button>
            </nav>

            <div className="sidebar-footer">
                <div className="sidebar-user">
                    <div className="sidebar-avatar">{getInitials(user?.name)}</div>
                    <div className="sidebar-user-info" onClick={() => { navigate("/profile"); handleNavClick(); }} style={{ cursor: "pointer" }}>
                        <div className="sidebar-user-name">{user?.name}</div>
                        <div className="sidebar-user-email">{user?.email}</div>
                    </div>
                    <button
                        className="btn btn-ghost btn-icon sidebar-logout-btn"
                        onClick={handleLogout}
                        title="Logout"
                    >
                        <FontAwesomeIcon icon={faRightFromBracket} />
                    </button>
                </div>
            </div>
        </aside>
    );
}
