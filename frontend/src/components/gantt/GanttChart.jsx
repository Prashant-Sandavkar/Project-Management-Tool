import { useMemo } from "react";

export default function GanttChart({ tasks }) {
    const { days, startDate, tasksWithDates } = useMemo(() => {
        const filtered = tasks.filter((t) => t.startDate || t.dueDate);

        if (filtered.length === 0) {
            // Default to next 30 days
            const start = new Date();
            start.setDate(start.getDate() - 7);
            const daysArr = [];
            for (let i = 0; i < 30; i++) {
                const d = new Date(start);
                d.setDate(d.getDate() + i);
                daysArr.push(d);
            }
            return { days: daysArr, startDate: start, tasksWithDates: [] };
        }

        // Get date range
        let minDate = new Date();
        let maxDate = new Date();

        filtered.forEach((t) => {
            const s = t.startDate ? new Date(t.startDate) : null;
            const e = t.dueDate ? new Date(t.dueDate) : null;
            if (s && s < minDate) minDate = new Date(s);
            if (e && e > maxDate) maxDate = new Date(e);
            if (s && s > maxDate) maxDate = new Date(s);
            if (e && e < minDate) minDate = new Date(e);
        });

        // Add buffer
        minDate.setDate(minDate.getDate() - 3);
        maxDate.setDate(maxDate.getDate() + 5);

        const daysArr = [];
        const current = new Date(minDate);
        while (current <= maxDate) {
            daysArr.push(new Date(current));
            current.setDate(current.getDate() + 1);
        }

        return { days: daysArr, startDate: minDate, tasksWithDates: filtered };
    }, [tasks]);

    const dayWidth = 40;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const getDaysDiff = (from, to) => {
        return Math.round((to - from) / (1000 * 60 * 60 * 24));
    };

    const isToday = (date) => {
        const d = new Date(date);
        d.setHours(0, 0, 0, 0);
        return d.getTime() === today.getTime();
    };

    const todayOffset = getDaysDiff(days[0], today);

    return (
        <div className="gantt-container">
            {/* Header */}
            <div className="gantt-header">
                <div className="gantt-header-labels">Task</div>
                <div className="gantt-header-timeline">
                    {days.map((day, i) => (
                        <div
                            key={i}
                            className={`gantt-header-day ${isToday(day) ? "today" : ""}`}
                            style={{ width: dayWidth, flexShrink: 0 }}
                        >
                            <div style={{ fontSize: "0.6rem", opacity: 0.6 }}>
                                {day.toLocaleDateString("en-US", { weekday: "short" }).charAt(0)}
                            </div>
                            <div>{day.getDate()}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Body */}
            <div className="gantt-body">
                {tasksWithDates.length === 0 ? (
                    <div className="empty-state" style={{ padding: "var(--space-8)" }}>
                        <div className="empty-state-icon">📅</div>
                        <div className="empty-state-title">No tasks with dates</div>
                        <div className="empty-state-desc">Add start and due dates to tasks to see them on the timeline</div>
                    </div>
                ) : (
                    tasksWithDates.map((task) => {
                        const taskStart = task.startDate
                            ? new Date(task.startDate)
                            : task.dueDate
                                ? new Date(task.dueDate)
                                : null;
                        const taskEnd = task.dueDate
                            ? new Date(task.dueDate)
                            : task.startDate
                                ? new Date(task.startDate)
                                : null;

                        if (!taskStart || !taskEnd) return null;

                        const left = getDaysDiff(days[0], taskStart) * dayWidth;
                        const width = Math.max((getDaysDiff(taskStart, taskEnd) + 1) * dayWidth, dayWidth);

                        return (
                            <div className="gantt-row" key={task._id}>
                                <div className="gantt-row-label">
                                    <span className={`badge badge-${task.status}`} style={{ marginRight: 4 }}>
                                        ●
                                    </span>
                                    {task.title}
                                </div>
                                <div className="gantt-row-timeline" style={{ minWidth: days.length * dayWidth }}>
                                    {/* Today line */}
                                    {todayOffset >= 0 && todayOffset < days.length && (
                                        <div className="gantt-today-line" style={{ left: todayOffset * dayWidth + dayWidth / 2 }} />
                                    )}
                                    <div
                                        className={`gantt-bar status-${task.status}`}
                                        style={{ left: Math.max(left, 0), width }}
                                        title={`${task.title}: ${taskStart.toLocaleDateString()} - ${taskEnd.toLocaleDateString()}`}
                                    />
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}
