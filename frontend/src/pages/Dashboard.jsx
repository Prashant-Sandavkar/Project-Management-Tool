import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import useAuthStore from "../store/authStore";
import ProjectModal from "../components/common/ProjectModal";

export default function Dashboard() {
    const { user } = useAuthStore();
    const navigate = useNavigate();
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [stats, setStats] = useState({ projects: 0, tasks: 0, done: 0, overdue: 0 });

    useEffect(() => {
        fetchProjects();
    }, []);

    const fetchProjects = async () => {
        try {
            const { data } = await api.get("/projects");
            setProjects(data);

            // Aggregate stats
            let totalTasks = 0;
            let doneTasks = 0;
            let overdueTasks = 0;

            for (const project of data) {
                try {
                    const { data: tasks } = await api.get(`/tasks?projectId=${project._id}`);
                    totalTasks += tasks.length;
                    doneTasks += tasks.filter((t) => t.status === "done").length;
                    overdueTasks += tasks.filter(
                        (t) => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== "done"
                    ).length;
                } catch (e) { }
            }

            setStats({
                projects: data.length,
                tasks: totalTasks,
                done: doneTasks,
                overdue: overdueTasks,
            });
        } catch (err) {
            console.error("Failed to fetch projects");
        } finally {
            setLoading(false);
        }
    };

    const handleCreateProject = async (projectData) => {
        try {
            await api.post("/projects", projectData);
            setShowModal(false);
            fetchProjects();
        } catch (err) {
            console.error("Failed to create project");
        }
    };

    const getInitials = (name) => {
        if (!name) return "?";
        return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
    };

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return "Good morning";
        if (hour < 18) return "Good afternoon";
        return "Good evening";
    };

    if (loading) {
        return (
            <div className="loading-spinner">
                <div className="spinner" />
            </div>
        );
    }

    return (
        <div className="animate-fadeIn">
            {/* Greeting */}
            <div className="dashboard-header">
                <h1 className="dashboard-greeting">
                    {getGreeting()}, <span>{user?.name?.split(" ")[0]}</span> 👋
                </h1>
                <p className="dashboard-subtitle">
                    Here's an overview of your projects and tasks.
                </p>
            </div>

            {/* Stats */}
            <div className="dashboard-stats">
                <div className="stat-card">
                    <div className="stat-card-icon" style={{ background: "rgba(249, 115, 22, 0.1)", color: "#f97316" }}>
                        📁
                    </div>
                    <div className="stat-card-value">{stats.projects}</div>
                    <div className="stat-card-label">Total Projects</div>
                </div>
                <div className="stat-card">
                    <div className="stat-card-icon" style={{ background: "rgba(59, 130, 246, 0.1)", color: "#3b82f6" }}>
                        ✅
                    </div>
                    <div className="stat-card-value">{stats.tasks}</div>
                    <div className="stat-card-label">Total Tasks</div>
                </div>
                <div className="stat-card">
                    <div className="stat-card-icon" style={{ background: "rgba(34, 197, 94, 0.1)", color: "#22c55e" }}>
                        🎯
                    </div>
                    <div className="stat-card-value">{stats.done}</div>
                    <div className="stat-card-label">Completed</div>
                </div>
                <div className="stat-card">
                    <div className="stat-card-icon" style={{ background: "rgba(239, 68, 68, 0.1)", color: "#ef4444" }}>
                        ⏰
                    </div>
                    <div className="stat-card-value">{stats.overdue}</div>
                    <div className="stat-card-label">Overdue Tasks</div>
                </div>
            </div>

            {/* Projects */}
            <div className="page-header">
                <h2 className="page-title">Your Projects</h2>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                    ＋ New Project
                </button>
            </div>

            <div className="projects-grid">
                {projects.map((project, i) => (
                    <div
                        key={project._id}
                        className="project-card animate-fadeInUp"
                        style={{ animationDelay: `${i * 0.05}s`, "--project-color": project.color || "#f97316" }}
                        onClick={() => navigate(`/project/${project._id}`)}
                    >
                        <div style={{
                            position: "absolute", top: 0, left: 0, right: 0, height: 3,
                            background: project.color || "#f97316",
                            borderRadius: "var(--radius-lg) var(--radius-lg) 0 0",
                        }} />
                        <div className="project-card-name">{project.name}</div>
                        <div className="project-card-desc">
                            {project.description || "No description"}
                        </div>
                        <div className="project-card-meta">
                            <div className="project-card-members">
                                {project.members?.slice(0, 4).map((m) => (
                                    <div key={m._id} className="sidebar-avatar" title={m.name}>
                                        {getInitials(m.name)}
                                    </div>
                                ))}
                                {project.members?.length > 4 && (
                                    <div className="sidebar-avatar" style={{ background: "var(--surface-2)", fontSize: "0.6rem" }}>
                                        +{project.members.length - 4}
                                    </div>
                                )}
                            </div>
                            <span>{new Date(project.createdAt).toLocaleDateString()}</span>
                        </div>
                    </div>
                ))}

                <div className="project-add-card" onClick={() => setShowModal(true)}>
                    <div className="project-add-icon">＋</div>
                    <span>Create New Project</span>
                </div>
            </div>

            <ProjectModal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                onSubmit={handleCreateProject}
            />
        </div>
    );
}
