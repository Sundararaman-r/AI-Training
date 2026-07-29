import { useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { api, Health } from "./api";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/knowledge", label: "Knowledge Hub" },
  { to: "/models", label: "Model Explorer" },
  { to: "/recommender", label: "Recommender" },
  { to: "/playground", label: "Prompt Playground" },
  { to: "/chatbot", label: "AI Chatbot" },
];

export default function App() {
  const [health, setHealth] = useState<Health | null>(null);

  useEffect(() => {
    api.health().then(setHealth).catch(() => setHealth(null));
  }, []);

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">AI</span>
          <span>Engineer Knowledge Hub</span>
        </div>
        <nav>
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) => (isActive ? "nav-item active" : "nav-item")}
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="status">
          {health ? (
            <>
              <div className={`dot ${health.status === "ok" ? "ok" : "bad"}`} />
              <div>
                <div>API online</div>
                <div className="muted">
                  LLM: {health.llm.active} · {health.articles} articles
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="dot bad" />
              <div>API offline</div>
            </>
          )}
        </div>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
