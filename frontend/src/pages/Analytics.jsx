import { useState, useEffect } from "react";
import api from "../api/axios";

export default function Analytics() {
    const [projects, setProjects] = useState([]);
    const [selectedProject, setSelectedProject] = useState("");
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchProjects();
    }, []);

    useEffect(() => {
        if (selectedProject) {
            fetchAnalytics(selectedProject);
        }
    }, [selectedProject]);

    const fetchProjects = async () => {
        try {
            const { data } = await api.get("/projects");
            setProjects(data);
            if (data.length > 0) {
                setSelectedProject(data[0]._id);
            }
        } catch (err) {
            console.error("Failed to fetch projects");
        } finally {
            setLoading(false);
        }
    };

    const fetchAnalytics = async (projectId) => {
        try {
            const { data } = await api.get(`/projects/${projectId}/analytics`);
            setAnalytics(data);
        } catch (err) {
            console.error("Failed to fetch analytics");
        }
    };

    if (loading) {
        return (
            <div className="loading-spinner">
                <div className="spinner" />
            </div>
        );
    }

    if (projects.length === 0) {
        return (
            <div className="empty-state animate-fadeIn">
                <div className="empty-state-icon">📊</div>
                <div className="empty-state-title">No Projects Yet</div>
                <div className="empty-state-desc">Create a project first to see analytics</div>
            </div>
        );
    }

    // Donut chart calculations
    const total = analytics?.totalTasks || 0;
    const circumference = 2 * Math.PI * 60;
    const todoPercent = total > 0 ? (analytics.statusBreakdown.todo / total) * 100 : 0;
    const ipPercent = total > 0 ? (analytics.statusBreakdown.inprogress / total) * 100 : 0;
    const donePercent = total > 0 ? (analytics.statusBreakdown.done / total) * 100 : 0;

    const todoLen = (todoPercent / 100) * circumference;
    const ipLen = (ipPercent / 100) * circumference;
    const doneLen = (donePercent / 100) * circumference;

    const todoOffset = 0;
    const ipOffset = -todoLen;
    const doneOffset = -(todoLen + ipLen);

    // Bar chart - priority
    const maxPriority = Math.max(
        analytics?.priorityBreakdown?.high || 0,
        analytics?.priorityBreakdown?.medium || 0,
        analytics?.priorityBreakdown?.low || 0,
        1
    );

    // Assignee chart
    const assigneeEntries = analytics?.tasksByAssignee ? Object.entries(analytics.tasksByAssignee) : [];
    const maxAssignee = Math.max(...assigneeEntries.map(([, v]) => v.todo + v.inprogress + v.done), 1);

    return (
        <div className="animate-fadeIn">
            <div className="page-header">
                <h1 className="page-title">📈 Analytics</h1>
                <select
                    className="form-select"
                    style={{ width: 220 }}
                    value={selectedProject}
                    onChange={(e) => setSelectedProject(e.target.value)}
                >
                    {projects.map((p) => (
                        <option key={p._id} value={p._id}>{p.name}</option>
                    ))}
                </select>
            </div>

            {analytics && (
                <>
                    {/* Overview Stats */}
                    <div className="dashboard-stats" style={{ marginBottom: "var(--space-8)" }}>
                        <div className="stat-card">
                            <div className="stat-card-value">{analytics.totalTasks}</div>
                            <div className="stat-card-label">Total Tasks</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-card-value" style={{ color: "var(--success)" }}>
                                {analytics.completionRate}%
                            </div>
                            <div className="stat-card-label">Completion Rate</div>
                            <div className="progress-bar" style={{ marginTop: "var(--space-3)" }}>
                                <div className="progress-bar-fill" style={{ width: `${analytics.completionRate}%` }} />
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-card-value" style={{ color: "var(--danger)" }}>
                                {analytics.overdueTasks}
                            </div>
                            <div className="stat-card-label">Overdue Tasks</div>
                        </div>
                    </div>

                    <div className="analytics-grid">
                        {/* Status Donut */}
                        <div className="analytics-card">
                            <div className="analytics-card-title">Task Status Distribution</div>
                            <div className="donut-chart">
                                {total > 0 ? (
                                    <svg className="donut-svg" viewBox="0 0 140 140">
                                        {/* Todo */}
                                        <circle cx="70" cy="70" r="60" fill="none" stroke="#6366f1" strokeWidth="14"
                                            strokeDasharray={`${todoLen} ${circumference - todoLen}`}
                                            strokeDashoffset={todoOffset}
                                        />
                                        {/* In Progress */}
                                        <circle cx="70" cy="70" r="60" fill="none" stroke="#f59e0b" strokeWidth="14"
                                            strokeDasharray={`${ipLen} ${circumference - ipLen}`}
                                            strokeDashoffset={ipOffset}
                                        />
                                        {/* Done */}
                                        <circle cx="70" cy="70" r="60" fill="none" stroke="#22c55e" strokeWidth="14"
                                            strokeDasharray={`${doneLen} ${circumference - doneLen}`}
                                            strokeDashoffset={doneOffset}
                                        />
                                        <text x="70" y="65" textAnchor="middle" fill="var(--text-primary)" fontSize="20" fontWeight="700">
                                            {total}
                                        </text>
                                        <text x="70" y="82" textAnchor="middle" fill="var(--text-muted)" fontSize="10">
                                            tasks
                                        </text>
                                    </svg>
                                ) : (
                                    <div style={{ color: "var(--text-muted)", fontSize: "var(--font-sm)" }}>No data</div>
                                )}
                                <div className="donut-legend">
                                    <div className="donut-legend-item">
                                        <div className="donut-legend-dot" style={{ background: "#6366f1" }} />
                                        <span>To Do</span>
                                        <span className="donut-legend-value">{analytics.statusBreakdown.todo}</span>
                                    </div>
                                    <div className="donut-legend-item">
                                        <div className="donut-legend-dot" style={{ background: "#f59e0b" }} />
                                        <span>In Progress</span>
                                        <span className="donut-legend-value">{analytics.statusBreakdown.inprogress}</span>
                                    </div>
                                    <div className="donut-legend-item">
                                        <div className="donut-legend-dot" style={{ background: "#22c55e" }} />
                                        <span>Done</span>
                                        <span className="donut-legend-value">{analytics.statusBreakdown.done}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Priority Bars */}
                        <div className="analytics-card">
                            <div className="analytics-card-title">Tasks by Priority</div>
                            <div className="chart-bars">
                                <div className="chart-bar-group">
                                    <div className="chart-bar-value">{analytics.priorityBreakdown.high}</div>
                                    <div
                                        className="chart-bar"
                                        style={{
                                            height: `${(analytics.priorityBreakdown.high / maxPriority) * 100}%`,
                                            background: "linear-gradient(to top, #ef4444, #f87171)",
                                        }}
                                    />
                                    <div className="chart-bar-label">High</div>
                                </div>
                                <div className="chart-bar-group">
                                    <div className="chart-bar-value">{analytics.priorityBreakdown.medium}</div>
                                    <div
                                        className="chart-bar"
                                        style={{
                                            height: `${(analytics.priorityBreakdown.medium / maxPriority) * 100}%`,
                                            background: "linear-gradient(to top, #f59e0b, #fbbf24)",
                                        }}
                                    />
                                    <div className="chart-bar-label">Medium</div>
                                </div>
                                <div className="chart-bar-group">
                                    <div className="chart-bar-value">{analytics.priorityBreakdown.low}</div>
                                    <div
                                        className="chart-bar"
                                        style={{
                                            height: `${(analytics.priorityBreakdown.low / maxPriority) * 100}%`,
                                            background: "linear-gradient(to top, #22c55e, #4ade80)",
                                        }}
                                    />
                                    <div className="chart-bar-label">Low</div>
                                </div>
                            </div>
                        </div>

                        {/* Assignee Breakdown */}
                        <div className="analytics-card" style={{ gridColumn: "1 / -1" }}>
                            <div className="analytics-card-title">Tasks by Assignee</div>
                            {assigneeEntries.length === 0 ? (
                                <div style={{ color: "var(--text-muted)", fontSize: "var(--font-sm)", textAlign: "center", padding: "var(--space-8)" }}>
                                    No tasks assigned yet
                                </div>
                            ) : (
                                <div className="chart-bars" style={{ height: 160 }}>
                                    {assigneeEntries.map(([name, counts]) => {
                                        const totalAssignee = counts.todo + counts.inprogress + counts.done;
                                        return (
                                            <div className="chart-bar-group" key={name}>
                                                <div className="chart-bar-value">{totalAssignee}</div>
                                                <div style={{
                                                    width: "100%",
                                                    maxWidth: 40,
                                                    height: `${(totalAssignee / maxAssignee) * 100}%`,
                                                    borderRadius: "var(--radius-sm) var(--radius-sm) 0 0",
                                                    display: "flex",
                                                    flexDirection: "column",
                                                    justifyContent: "flex-end",
                                                    overflow: "hidden",
                                                    minHeight: 4,
                                                }}>
                                                    {counts.done > 0 && (
                                                        <div style={{ height: `${(counts.done / totalAssignee) * 100}%`, background: "#22c55e", minHeight: 2 }} />
                                                    )}
                                                    {counts.inprogress > 0 && (
                                                        <div style={{ height: `${(counts.inprogress / totalAssignee) * 100}%`, background: "#f59e0b", minHeight: 2 }} />
                                                    )}
                                                    {counts.todo > 0 && (
                                                        <div style={{ height: `${(counts.todo / totalAssignee) * 100}%`, background: "#6366f1", minHeight: 2 }} />
                                                    )}
                                                </div>
                                                <div className="chart-bar-label">{name.split(" ")[0]}</div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
