import { useState, useEffect } from "react";
import api from "../api/axios";

const actionIcons = {
    created: "🆕",
    updated: "✏️",
    deleted: "🗑️",
    completed: "✅",
    assigned: "👤",
    moved: "🔄",
};

export default function ActivityLog() {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchActivities();
    }, []);

    const fetchActivities = async () => {
        try {
            const { data } = await api.get("/activity?limit=50");
            setActivities(data);
        } catch (err) {
            console.error("Failed to fetch activities");
        } finally {
            setLoading(false);
        }
    };

    const timeAgo = (date) => {
        const diff = Date.now() - new Date(date).getTime();
        const mins = Math.floor(diff / 60000);
        if (mins < 1) return "Just now";
        if (mins < 60) return `${mins}m ago`;
        const hrs = Math.floor(mins / 60);
        if (hrs < 24) return `${hrs}h ago`;
        const days = Math.floor(hrs / 24);
        if (days < 7) return `${days}d ago`;
        return new Date(date).toLocaleDateString();
    };

    const getInitials = (name) => {
        if (!name) return "?";
        return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
    };

    return (
        <div className="animate-fadeIn">
            <div className="page-header">
                <h1 className="page-title">📋 Activity Log</h1>
            </div>

            {loading ? (
                <div style={{ textAlign: "center", padding: "var(--space-12)", color: "var(--text-muted)" }}>
                    Loading activities...
                </div>
            ) : activities.length === 0 ? (
                <div className="activity-empty">
                    <div style={{ fontSize: "3rem", marginBottom: "var(--space-4)" }}>📭</div>
                    <h3>No activity yet</h3>
                    <p style={{ color: "var(--text-muted)" }}>Activities will appear here as you work on your projects.</p>
                </div>
            ) : (
                <div className="activity-timeline">
                    {activities.map((a) => (
                        <div key={a._id} className="activity-item">
                            <div className="activity-avatar">
                                {getInitials(a.userId?.name)}
                            </div>
                            <div className="activity-content">
                                <div className="activity-header">
                                    <span className="activity-user">{a.userId?.name}</span>
                                    <span className="activity-time">{timeAgo(a.createdAt)}</span>
                                </div>
                                <div className="activity-detail">
                                    <span className="activity-icon">{actionIcons[a.action] || "📌"}</span>
                                    <span>{a.details || `${a.action} a ${a.entityType}`}</span>
                                </div>
                                {a.projectId && (
                                    <div className="activity-project">
                                        in <strong>{a.projectId.name}</strong>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
