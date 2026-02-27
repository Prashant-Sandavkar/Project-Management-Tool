import { useState, useEffect } from "react";
import api from "../api/axios";
import useAuthStore from "../store/authStore";

export default function Profile() {
    const { user, setAuth } = useAuthStore();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: "", text: "" });

    useEffect(() => {
        if (user) {
            setName(user.name || "");
            setEmail(user.email || "");
        }
    }, [user]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: "", text: "" });

        try {
            const { data } = await api.put("/users/me", { name, email });
            // Update local store
            setAuth({ user: data, token: useAuthStore.getState().token });
            setMessage({ type: "success", text: "Profile updated successfully!" });
        } catch (err) {
            setMessage({
                type: "error",
                text: err.response?.data?.message || "Failed to update profile",
            });
        } finally {
            setLoading(false);
        }
    };

    const getInitials = (n) => {
        if (!n) return "?";
        return n.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
    };

    return (
        <div className="animate-fadeIn">
            <div className="page-header">
                <h1 className="page-title">👤 Profile</h1>
            </div>

            <div className="settings-layout">
                {/* Profile Card */}
                <div className="settings-card profile-hero-card">
                    <div className="profile-hero">
                        <div className="profile-avatar-large">
                            {getInitials(user?.name)}
                        </div>
                        <div className="profile-hero-info">
                            <h2 style={{ fontSize: "var(--font-2xl)", fontWeight: 700 }}>
                                {user?.name}
                            </h2>
                            <p style={{ color: "var(--text-muted)", fontSize: "var(--font-sm)" }}>
                                {user?.email}
                            </p>
                            <span className={`badge badge-${user?.role === "admin" ? "high" : "todo"}`} style={{ marginTop: "var(--space-2)" }}>
                                {user?.role}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Edit Form */}
                <div className="settings-card">
                    <h3 className="settings-card-title">Edit Profile</h3>

                    {message.text && (
                        <div className={`settings-alert ${message.type === "success" ? "settings-alert-success" : "settings-alert-error"}`}>
                            {message.type === "success" ? "✓" : "✕"} {message.text}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label">Full Name</label>
                            <input
                                className="form-input"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Your full name"
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Email Address</label>
                            <input
                                type="email"
                                className="form-input"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@example.com"
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Role</label>
                            <input
                                className="form-input"
                                value={user?.role || "member"}
                                disabled
                                style={{ opacity: 0.6, cursor: "not-allowed" }}
                            />
                        </div>
                        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "var(--space-6)" }}>
                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={loading || (!name.trim() && !email.trim())}
                            >
                                {loading ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Account Info */}
                <div className="settings-card">
                    <h3 className="settings-card-title">Account Information</h3>
                    <div className="settings-info-grid">
                        <div className="settings-info-item">
                            <span className="settings-info-label">Account ID</span>
                            <span className="settings-info-value" style={{ fontFamily: "monospace", fontSize: "var(--font-xs)" }}>
                                {user?._id}
                            </span>
                        </div>
                        <div className="settings-info-item">
                            <span className="settings-info-label">Member Since</span>
                            <span className="settings-info-value">
                                {user?.createdAt
                                    ? new Date(user.createdAt).toLocaleDateString("en-US", {
                                        year: "numeric",
                                        month: "long",
                                        day: "numeric",
                                    })
                                    : "—"}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
