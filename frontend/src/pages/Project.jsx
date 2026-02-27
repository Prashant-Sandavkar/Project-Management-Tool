import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";
import KanbanBoard from "../components/kanban/KanbanBoard";
import GanttChart from "../components/gantt/GanttChart";
import TaskModal from "../components/common/TaskModal";
import TaskDetail from "./TaskDetail";

export default function Project() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [project, setProject] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("kanban");
    const [showTaskModal, setShowTaskModal] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [selectedTask, setSelectedTask] = useState(null);
    const [defaultStatus, setDefaultStatus] = useState("todo");

    const fetchProject = useCallback(async () => {
        try {
            const { data } = await api.get(`/projects/${id}`);
            setProject(data);
        } catch (err) {
            console.error("Failed to fetch project");
            navigate("/dashboard");
        }
    }, [id, navigate]);

    const fetchTasks = useCallback(async () => {
        try {
            const { data } = await api.get(`/tasks?projectId=${id}`);
            setTasks(data);
        } catch (err) {
            console.error("Failed to fetch tasks");
        }
    }, [id]);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            await Promise.all([fetchProject(), fetchTasks()]);
            setLoading(false);
        };
        load();
    }, [fetchProject, fetchTasks]);

    const handleDragEnd = async (result) => {
        if (!result.destination) return;

        const { source, destination, draggableId } = result;

        if (source.droppableId === destination.droppableId && source.index === destination.index) {
            return;
        }

        // Optimistic update
        const updatedTasks = [...tasks];
        const draggedTask = updatedTasks.find((t) => t._id === draggableId);
        if (!draggedTask) return;

        draggedTask.status = destination.droppableId;

        // Reorder within the column
        const columnTasks = updatedTasks
            .filter((t) => t.status === destination.droppableId)
            .sort((a, b) => a.order - b.order);

        // Remove dragged task and reinsert at new position
        const withoutDragged = columnTasks.filter((t) => t._id !== draggableId);
        withoutDragged.splice(destination.index, 0, draggedTask);

        // Update order values
        const reorderedMappings = withoutDragged.map((t, i) => ({
            _id: t._id,
            status: destination.droppableId,
            order: i,
        }));

        // Apply locally
        reorderedMappings.forEach((mapping) => {
            const task = updatedTasks.find((t) => t._id === mapping._id);
            if (task) {
                task.status = mapping.status;
                task.order = mapping.order;
            }
        });

        setTasks([...updatedTasks]);

        // Persist to server
        try {
            await api.put("/tasks/reorder", { tasks: reorderedMappings });
        } catch (err) {
            // Revert on error
            fetchTasks();
        }
    };

    const handleCreateTask = async (taskData) => {
        try {
            await api.post("/tasks", { ...taskData, projectId: id, status: defaultStatus });
            setShowTaskModal(false);
            fetchTasks();
        } catch (err) {
            console.error("Failed to create task");
        }
    };

    const handleUpdateTask = async (taskData) => {
        try {
            await api.put(`/tasks/${editingTask._id}`, taskData);
            setEditingTask(null);
            setShowTaskModal(false);
            fetchTasks();
            if (selectedTask?._id === editingTask._id) {
                setSelectedTask({ ...selectedTask, ...taskData });
            }
        } catch (err) {
            console.error("Failed to update task");
        }
    };

    const handleDeleteTask = async (taskId) => {
        try {
            await api.delete(`/tasks/${taskId}`);
            fetchTasks();
            if (selectedTask?._id === taskId) {
                setSelectedTask(null);
            }
        } catch (err) {
            console.error("Failed to delete task");
        }
    };

    const handleAddTask = (status) => {
        setDefaultStatus(status);
        setEditingTask(null);
        setShowTaskModal(true);
    };

    const handleTaskClick = (task) => {
        setSelectedTask(task);
    };

    const handleEditTask = (task) => {
        setEditingTask(task);
        setShowTaskModal(true);
    };

    const handleDeleteProject = async () => {
        if (!window.confirm("Are you sure you want to delete this project and all its tasks?")) return;
        try {
            await api.delete(`/projects/${id}`);
            navigate("/dashboard");
        } catch (err) {
            console.error("Failed to delete project");
        }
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
            {/* Project Header */}
            <div className="page-header">
                <div>
                    <h1 className="page-title" style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                        <span
                            style={{
                                width: 12,
                                height: 12,
                                borderRadius: "50%",
                                background: project?.color || "#6366f1",
                                display: "inline-block",
                            }}
                        />
                        {project?.name}
                    </h1>
                    {project?.description && (
                        <p style={{ color: "var(--text-muted)", fontSize: "var(--font-sm)", marginTop: "var(--space-1)" }}>
                            {project.description}
                        </p>
                    )}
                </div>
                <div className="page-actions">
                    <button className="btn btn-danger btn-sm" onClick={handleDeleteProject}>
                        🗑 Delete
                    </button>
                </div>
            </div>

            {/* Tabs */}
            <div className="tabs">
                <button
                    className={`tab ${activeTab === "kanban" ? "active" : ""}`}
                    onClick={() => setActiveTab("kanban")}
                >
                    📋 Kanban
                </button>
                <button
                    className={`tab ${activeTab === "gantt" ? "active" : ""}`}
                    onClick={() => setActiveTab("gantt")}
                >
                    📊 Timeline
                </button>
            </div>

            {/* Content */}
            {activeTab === "kanban" ? (
                <KanbanBoard
                    tasks={tasks}
                    onDragEnd={handleDragEnd}
                    onTaskClick={handleTaskClick}
                    onAddTask={handleAddTask}
                />
            ) : (
                <GanttChart tasks={tasks} />
            )}

            {/* Task Detail Drawer */}
            {selectedTask && (
                <TaskDetail
                    task={selectedTask}
                    onClose={() => setSelectedTask(null)}
                    onEdit={handleEditTask}
                    onDelete={handleDeleteTask}
                    onUpdate={() => fetchTasks()}
                />
            )}

            {/* Task Modal */}
            <TaskModal
                isOpen={showTaskModal}
                onClose={() => {
                    setShowTaskModal(false);
                    setEditingTask(null);
                }}
                onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
                task={editingTask}
                members={project?.members || []}
            />
        </div>
    );
}
