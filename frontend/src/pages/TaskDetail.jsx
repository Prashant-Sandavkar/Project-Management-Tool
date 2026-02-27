import { useState, useEffect } from "react";
import api from "../api/axios";
import useAuthStore from "../store/authStore";

export default function TaskDetail({ task, onClose, onEdit, onDelete, onUpdate }) {
    const { user } = useAuthStore();
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState("");
    const [loadingComments, setLoadingComments] = useState(false);

    useEffect(() => {
        if (task?._id) {
            fetchComments();
        }
    }, [task?._id]);

    const fetchComments = async () => {
        setLoadingComments(true);
        try {
            const { data } = await api.get(`/comments?taskId=${task._id}`);
            setComments(data);
        } catch (err) {
            console.error("Failed to fetch comments");
        } finally {
            setLoadingComments(false);
        }
    };

    const handleAddComment = async (e) => {
        e.preventDefault();
        if (!newComment.trim()) return;

        try {
            await api.post("/comments", { taskId: task._id, content: newComment });
            setNewComment("");
            fetchComments();
        } catch (err) {
            console.error("Failed to add comment");
        }
    };

    const handleDeleteComment = async (commentId) => {
        try {
            await api.delete(`/comments/${commentId}`);
            fetchComments();
        } catch (err) {
            console.error("Failed to delete comment");
        }
    };

    const getInitials = (name) => {
        if (!name) return "?";
        return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
    };

    const timeAgo = (date) => {
        const diff = Date.now() - new Date(date).getTime();
        const mins = Math.floor(diff / 60000);
        if (mins < 1) return "just now";
        if (mins < 60) return `${mins}m ago`;
        const hours = Math.floor(mins / 60);
        if (hours < 24) return `${hours}h ago`;
        const days = Math.floor(hours / 24);
        return `${days}d ago`;
    };

    const statusLabels = { todo: "To Do", inprogress: "In Progress", done: "Done" };

    return (
        <>
            <div
                style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.3)", zIndex: 199 }}
                onClick={onClose}
            />
            <div className="task-detail-panel">
                <div className="task-detail-header">
                    <h3 style={{ fontSize: "var(--font-lg)", fontWeight: 600 }}>Task Details</h3>
                    <div style={{ display: "flex", gap: "var(--space-2)" }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => onEdit(task)}>
                            ✏️ Edit
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => onDelete(task._id)}>
                            🗑
                        </button>
                        <button className="modal-close" onClick={onClose}>✕</button>
                    </div>
                </div>

                <div className="task-detail-body">
                    <h2 style={{ fontSize: "var(--font-xl)", fontWeight: 600, marginBottom: "var(--space-4)" }}>
                        {task.title}
                    </h2>

                    {task.description && (
                        <p style={{ color: "var(--text-secondary)", fontSize: "var(--font-sm)", marginBottom: "var(--space-6)", lineHeight: 1.6 }}>
                            {task.description}
                        </p>
                    )}

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
                        <div className="task-detail-field">
                            <div className="task-detail-field-label">Status</div>
                            <span className={`badge badge-${task.status}`}>{statusLabels[task.status]}</span>
                        </div>
                        <div className="task-detail-field">
                            <div className="task-detail-field-label">Priority</div>
                            <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                        </div>
                        <div className="task-detail-field">
                            <div className="task-detail-field-label">Assignee</div>
                            {task.assignee ? (
                                <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                                    <div className="sidebar-avatar" style={{ width: 24, height: 24, fontSize: "0.6rem" }}>
                                        {getInitials(task.assignee.name)}
                                    </div>
                                    <span style={{ fontSize: "var(--font-sm)" }}>{task.assignee.name}</span>
                                </div>
                            ) : (
                                <span style={{ fontSize: "var(--font-sm)", color: "var(--text-muted)" }}>Unassigned</span>
                            )}
                        </div>
                        <div className="task-detail-field">
                            <div className="task-detail-field-label">Due Date</div>
                            <span style={{ fontSize: "var(--font-sm)" }}>
                                {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "Not set"}
                            </span>
                        </div>
                    </div>

                    {/* Comments */}
                    <div className="comments-section">
                        <h4 style={{ fontSize: "var(--font-base)", fontWeight: 600, marginBottom: "var(--space-4)" }}>
                            💬 Comments ({comments.length})
                        </h4>

                        <form onSubmit={handleAddComment} className="comment-input-group" style={{ marginBottom: "var(--space-5)" }}>
                            <input
                                className="form-input"
                                value={newComment}
                                onChange={(e) => setNewComment(e.target.value)}
                                placeholder="Write a comment..."
                            />
                            <button type="submit" className="btn btn-primary btn-sm" disabled={!newComment.trim()}>
                                Send
                            </button>
                        </form>

                        <div className="comment-list">
                            {loadingComments ? (
                                <div className="loading-spinner" style={{ padding: "var(--space-4)" }}>
                                    <div className="spinner" style={{ width: 24, height: 24 }} />
                                </div>
                            ) : comments.length === 0 ? (
                                <p style={{ color: "var(--text-muted)", fontSize: "var(--font-sm)", textAlign: "center" }}>
                                    No comments yet. Be the first to comment!
                                </p>
                            ) : (
                                comments.map((comment) => (
                                    <div className="comment-item" key={comment._id}>
                                        <div className="sidebar-avatar" style={{ width: 30, height: 30, fontSize: "0.65rem", flexShrink: 0 }}>
                                            {getInitials(comment.userId?.name)}
                                        </div>
                                        <div className="comment-body">
                                            <div className="comment-header">
                                                <span className="comment-author">{comment.userId?.name}</span>
                                                <span className="comment-time">{timeAgo(comment.createdAt)}</span>
                                                {comment.userId?._id === user?._id && (
                                                    <button
                                                        className="btn btn-ghost btn-sm"
                                                        onClick={() => handleDeleteComment(comment._id)}
                                                        style={{ marginLeft: "auto", fontSize: "0.7rem", padding: "2px 6px", height: "auto" }}
                                                    >
                                                        ✕
                                                    </button>
                                                )}
                                            </div>
                                            <div className="comment-text">{comment.content}</div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
