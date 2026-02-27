import { useState, useEffect } from "react";
import Modal from "./Modal";

export default function TaskModal({ isOpen, onClose, onSubmit, task = null, members = [] }) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [assignee, setAssignee] = useState("");
    const [priority, setPriority] = useState("medium");
    const [status, setStatus] = useState("todo");
    const [startDate, setStartDate] = useState("");
    const [dueDate, setDueDate] = useState("");

    useEffect(() => {
        if (task) {
            setTitle(task.title || "");
            setDescription(task.description || "");
            setAssignee(task.assignee?._id || task.assignee || "");
            setPriority(task.priority || "medium");
            setStatus(task.status || "todo");
            setStartDate(task.startDate ? task.startDate.split("T")[0] : "");
            setDueDate(task.dueDate ? task.dueDate.split("T")[0] : "");
        } else {
            setTitle("");
            setDescription("");
            setAssignee("");
            setPriority("medium");
            setStatus("todo");
            setStartDate("");
            setDueDate("");
        }
    }, [task, isOpen]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!title.trim()) return;
        onSubmit({
            title,
            description,
            assignee: assignee || null,
            priority,
            status,
            startDate: startDate || null,
            dueDate: dueDate || null,
        });
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={task ? "Edit Task" : "Create Task"}
            footer={
                <>
                    <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
                    <button className="btn btn-primary" onClick={handleSubmit}>
                        {task ? "Update" : "Create"}
                    </button>
                </>
            }
        >
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label className="form-label">Title</label>
                    <input
                        className="form-input"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Task title..."
                        autoFocus
                    />
                </div>
                <div className="form-group">
                    <label className="form-label">Description</label>
                    <textarea
                        className="form-textarea"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Task description..."
                        rows={3}
                    />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
                    <div className="form-group">
                        <label className="form-label">Status</label>
                        <select className="form-select" value={status} onChange={(e) => setStatus(e.target.value)}>
                            <option value="todo">To Do</option>
                            <option value="inprogress">In Progress</option>
                            <option value="done">Done</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Priority</label>
                        <select className="form-select" value={priority} onChange={(e) => setPriority(e.target.value)}>
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                        </select>
                    </div>
                </div>
                <div className="form-group">
                    <label className="form-label">Assignee</label>
                    <select className="form-select" value={assignee} onChange={(e) => setAssignee(e.target.value)}>
                        <option value="">Unassigned</option>
                        {members.map((m) => (
                            <option key={m._id} value={m._id}>{m.name}</option>
                        ))}
                    </select>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
                    <div className="form-group">
                        <label className="form-label">Start Date</label>
                        <input
                            type="date"
                            className="form-input"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Due Date</label>
                        <input
                            type="date"
                            className="form-input"
                            value={dueDate}
                            onChange={(e) => setDueDate(e.target.value)}
                        />
                    </div>
                </div>
            </form>
        </Modal>
    );
}
