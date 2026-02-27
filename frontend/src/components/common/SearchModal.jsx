import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMagnifyingGlass, faXmark } from "@fortawesome/free-solid-svg-icons";

export default function SearchModal({ isOpen, onClose }) {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState({ projects: [], tasks: [] });
    const [loading, setLoading] = useState(false);
    const inputRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 100);
            setQuery("");
            setResults({ projects: [], tasks: [] });
        }
    }, [isOpen]);

    useEffect(() => {
        if (query.trim().length < 2) { setResults({ projects: [], tasks: [] }); return; }
        const timer = setTimeout(async () => {
            setLoading(true);
            try {
                const { data } = await api.get(`/search?q=${encodeURIComponent(query)}`);
                setResults(data);
            } catch { setResults({ projects: [], tasks: [] }); }
            setLoading(false);
        }, 300);
        return () => clearTimeout(timer);
    }, [query]);

    useEffect(() => {
        const handler = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === "k") { e.preventDefault(); onClose?.(); }
            if (e.key === "Escape") onClose?.();
        };
        if (isOpen) document.addEventListener("keydown", handler);
        return () => document.removeEventListener("keydown", handler);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const hasResults = results.projects.length > 0 || results.tasks.length > 0;

    return (
        <div className="search-overlay" onClick={onClose}>
            <div className="search-modal" onClick={(e) => e.stopPropagation()}>
                <div className="search-input-wrap">
                    <FontAwesomeIcon icon={faMagnifyingGlass} className="search-input-icon" />
                    <input
                        ref={inputRef}
                        className="search-input"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search projects and tasks..."
                    />
                    <button className="search-close" onClick={onClose}>
                        <FontAwesomeIcon icon={faXmark} />
                    </button>
                </div>

                {query.trim().length >= 2 && (
                    <div className="search-results">
                        {loading && <div className="search-empty">Searching...</div>}
                        {!loading && !hasResults && <div className="search-empty">No results found</div>}

                        {results.projects.length > 0 && (
                            <div className="search-section">
                                <div className="search-section-title">Projects</div>
                                {results.projects.map((p) => (
                                    <div key={p._id} className="search-item" onClick={() => { navigate(`/project/${p._id}`); onClose(); }}>
                                        <span className="search-item-dot" style={{ background: p.color || "#f97316" }} />
                                        <div>
                                            <div className="search-item-title">{p.name}</div>
                                            {p.description && <div className="search-item-desc">{p.description}</div>}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {results.tasks.length > 0 && (
                            <div className="search-section">
                                <div className="search-section-title">Tasks</div>
                                {results.tasks.map((t) => (
                                    <div key={t._id} className="search-item" onClick={() => { navigate(`/project/${t.projectId?._id}`); onClose(); }}>
                                        <span className={`badge badge-${t.status}`} style={{ fontSize: "0.65rem" }}>
                                            {t.status}
                                        </span>
                                        <div>
                                            <div className="search-item-title">{t.title}</div>
                                            <div className="search-item-desc">{t.projectId?.name}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                <div className="search-footer">
                    <kbd>Ctrl</kbd> + <kbd>K</kbd> to toggle search
                </div>
            </div>
        </div>
    );
}
