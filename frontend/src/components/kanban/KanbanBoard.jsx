import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

const COLUMNS = [
    { id: "todo", title: "To Do", color: "var(--status-todo)" },
    { id: "inprogress", title: "In Progress", color: "var(--status-inprogress)" },
    { id: "done", title: "Done", color: "var(--status-done)" },
];

export default function KanbanBoard({ tasks, onDragEnd, onTaskClick, onAddTask }) {
    const getInitials = (name) => {
        if (!name) return "?";
        return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
    };

    const formatDate = (date) => {
        if (!date) return "";
        return new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" });
    };

    const getColumnTasks = (columnId) =>
        tasks.filter((t) => t.status === columnId).sort((a, b) => a.order - b.order);

    return (
        <DragDropContext onDragEnd={onDragEnd}>
            <div className="kanban-board">
                {COLUMNS.map((col) => {
                    const columnTasks = getColumnTasks(col.id);
                    return (
                        <div className="kanban-column" key={col.id}>
                            <div className="kanban-column-header">
                                <div className="kanban-column-title">
                                    <span className="kanban-column-dot" style={{ background: col.color }} />
                                    {col.title}
                                </div>
                                <span className="kanban-column-count">{columnTasks.length}</span>
                            </div>

                            <Droppable droppableId={col.id}>
                                {(provided, snapshot) => (
                                    <div
                                        className="kanban-column-body"
                                        ref={provided.innerRef}
                                        {...provided.droppableProps}
                                        style={{
                                            background: snapshot.isDraggingOver ? "rgba(249, 115, 22, 0.04)" : "transparent",
                                        }}
                                    >
                                        {columnTasks.map((task, index) => (
                                            <Draggable key={task._id} draggableId={task._id} index={index}>
                                                {(provided, snapshot) => (
                                                    <div
                                                        className={`kanban-card ${snapshot.isDragging ? "dragging" : ""}`}
                                                        ref={provided.innerRef}
                                                        {...provided.draggableProps}
                                                        {...provided.dragHandleProps}
                                                        onClick={() => onTaskClick(task)}
                                                    >
                                                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "var(--space-2)" }}>
                                                            <span className={`badge badge-${task.priority}`}>
                                                                {task.priority}
                                                            </span>
                                                        </div>
                                                        <div className="kanban-card-title">{task.title}</div>
                                                        {task.description && (
                                                            <div className="kanban-card-desc">{task.description}</div>
                                                        )}
                                                        <div className="kanban-card-footer">
                                                            <div className="kanban-card-assignee">
                                                                {task.assignee ? (
                                                                    <>
                                                                        <div className="sidebar-avatar" style={{ width: 22, height: 22, fontSize: "0.6rem" }}>
                                                                            {getInitials(task.assignee.name)}
                                                                        </div>
                                                                        <span>{task.assignee.name}</span>
                                                                    </>
                                                                ) : (
                                                                    <span style={{ color: "var(--text-muted)", fontSize: "var(--font-xs)" }}>
                                                                        Unassigned
                                                                    </span>
                                                                )}
                                                            </div>
                                                            {task.dueDate && (
                                                                <span className="kanban-card-date">
                                                                    📅 {formatDate(task.dueDate)}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                            </Draggable>
                                        ))}
                                        {provided.placeholder}

                                        <button className="kanban-add-btn" onClick={() => onAddTask(col.id)}>
                                            ＋ Add Task
                                        </button>
                                    </div>
                                )}
                            </Droppable>
                        </div>
                    );
                })}
            </div>
        </DragDropContext>
    );
}
