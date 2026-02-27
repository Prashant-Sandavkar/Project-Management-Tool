import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";

export default function AppLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className={`app-layout ${sidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
            {/* Overlay for mobile/collapsed sidebar */}
            {sidebarOpen && (
                <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
            )}
            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
            <Header onToggleSidebar={() => setSidebarOpen((prev) => !prev)} />
            <main className="main-content">
                <Outlet />
            </main>
        </div>
    );
}
