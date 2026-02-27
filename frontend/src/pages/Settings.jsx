import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import useAuthStore from "../store/authStore";

export default function Settings() {
    const navigate = useNavigate();
    const { user, logout } = useAuthStore();

    // Password change
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmNewPassword, setConfirmNewPassword] = useState("");
    const [pwLoading, setPwLoading] = useState(false);
    const [pwMessage, setPwMessage] = useState({ type: "", text: "" });

    // Account deletion
    const [deleteConfirm, setDeleteConfirm] = useState("");
    const [delLoading, setDelLoading] = useState(false);

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setPwMessage({ type: "", text: "" });

        if (newPassword !== confirmNewPassword) {
            setPwMessage({ type: "error", text: "New passwords do not match" });
            return;
        }

        if (newPassword.length < 6) {
            setPwMessage({ type: "error", text: "New password must be at least 6 characters" });
            return;
        }

        setPwLoading(true);
        try {
            await api.put("/users/change-password", { currentPassword, newPassword });
            setPwMessage({ type: "success", text: "Password changed successfully!" });
            setCurrentPassword("");
            setNewPassword("");
            setConfirmNewPassword("");
        } catch (err) {
            setPwMessage({
                type: "error",
                text: err.response?.data?.message || "Failed to change password",
            });
        } finally {
            setPwLoading(false);
        }
    };

    const handleDeleteAccount = async () => {
        if (deleteConfirm !== "DELETE") return;

        setDelLoading(true);
        try {
            await api.delete("/users/me");
            logout();
            navigate("/login");
        } catch (err) {
            console.error("Failed to delete account");
        } finally {
            setDelLoading(false);
        }
    };

    return (
        <div className="animate-fadeIn">
            <div className="page-header">
                <h1 className="page-title">⚙️ Settings</h1>
            </div>

            <div className="settings-layout">
                {/* Change Password */}
                <div className="settings-card">
                    <h3 className="settings-card-title">🔒 Change Password</h3>
                    <p className="settings-card-desc">
                        Update your password to keep your account secure.
                    </p>

                    {pwMessage.text && (
                        <div className={`settings-alert ${pwMessage.type === "success" ? "settings-alert-success" : "settings-alert-error"}`}>
                            {pwMessage.type === "success" ? "✓" : "✕"} {pwMessage.text}
                        </div>
                    )}

                    <form onSubmit={handleChangePassword}>
                        <div className="form-group">
                            <label className="form-label">Current Password</label>
                            <input
                                type="password"
                                className="form-input"
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                placeholder="Enter current password"
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">New Password</label>
                            <input
                                type="password"
                                className="form-input"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="At least 6 characters"
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Confirm New Password</label>
                            <input
                                type="password"
                                className="form-input"
                                value={confirmNewPassword}
                                onChange={(e) => setConfirmNewPassword(e.target.value)}
                                placeholder="Re-enter new password"
                            />
                        </div>
                        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "var(--space-6)" }}>
                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={pwLoading || !currentPassword || !newPassword || !confirmNewPassword}
                            >
                                {pwLoading ? "Updating..." : "Update Password"}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Account Details */}
                <div className="settings-card">
                    <h3 className="settings-card-title">📋 Account Details</h3>
                    <div className="settings-info-grid">
                        <div className="settings-info-item">
                            <span className="settings-info-label">Name</span>
                            <span className="settings-info-value">{user?.name}</span>
                        </div>
                        <div className="settings-info-item">
                            <span className="settings-info-label">Email</span>
                            <span className="settings-info-value">{user?.email}</span>
                        </div>
                        <div className="settings-info-item">
                            <span className="settings-info-label">Role</span>
                            <span className="settings-info-value" style={{ textTransform: "capitalize" }}>
                                {user?.role}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Danger Zone */}
                <div className="settings-card settings-danger-card">
                    <h3 className="settings-card-title" style={{ color: "var(--danger)" }}>
                        ⚠️ Danger Zone
                    </h3>
                    <p className="settings-card-desc">
                        Permanently delete your account and all associated data. This action is irreversible.
                        All projects you own, their tasks, and your comments will be permanently removed.
                    </p>

                    <div className="form-group" style={{ marginTop: "var(--space-4)" }}>
                        <label className="form-label">
                            Type <strong>DELETE</strong> to confirm
                        </label>
                        <input
                            className="form-input"
                            value={deleteConfirm}
                            onChange={(e) => setDeleteConfirm(e.target.value)}
                            placeholder="Type DELETE to confirm"
                            style={{ maxWidth: 300 }}
                        />
                    </div>

                    <button
                        className="btn btn-danger"
                        onClick={handleDeleteAccount}
                        disabled={deleteConfirm !== "DELETE" || delLoading}
                    >
                        {delLoading ? "Deleting..." : "🗑 Delete My Account"}
                    </button>
                </div>
            </div>
        </div>
    );
}
