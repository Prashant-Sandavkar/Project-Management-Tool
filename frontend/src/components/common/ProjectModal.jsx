import { useState, useEffect } from "react";
import Modal from "./Modal";

const COLORS = [
    "#f97316", "#ef4444", "#8b5cf6", "#3b82f6",
    "#22c55e", "#f59e0b", "#ec4899", "#06b6d4",
];

export default function ProjectModal({ isOpen, onClose, onSubmit, project = null }) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [color, setColor] = useState("#f97316");

    useEffect(() => {
        if (project) {
            setName(project.name || "");
            setDescription(project.description || "");
            setColor(project.color || "#f97316");
        } else {
            setName("");
            setDescription("");
            setColor("#e0e0e0");
        }
    }, [project, isOpen]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!name.trim()) return;
        onSubmit({ name, description, color });
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={project ? "Edit Project" : "Create Project"}
            footer={
                <>
                    <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
                    <button className="btn btn-primary" onClick={handleSubmit}>
                        {project ? "Update" : "Create"}
                    </button>
                </>
            }
        >
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label className="form-label">Project Name</label>
                    <input
                        className="form-input"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter project name..."
                        autoFocus
                    />
                </div>
                <div className="form-group">
                    <label className="form-label">Description</label>
                    <textarea
                        className="form-textarea"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Brief project description..."
                        rows={3}
                    />
                </div>
                <div className="form-group">
                    <label className="form-label">Color</label>
                    <div className="color-picker">
                        {COLORS.map((c) => (
                            <div
                                key={c}
                                className={`color-option ${color === c ? "selected" : ""}`}
                                style={{ background: c }}
                                onClick={() => setColor(c)}
                            />
                        ))}
                    </div>
                </div>
            </form>
        </Modal>
    );
}
