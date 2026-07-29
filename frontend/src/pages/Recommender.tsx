import { useState } from "react";
import { api, ModelReco, Tool } from "../api";

const TASKS = [
  "chat", "coding", "reasoning", "summarization", "extraction",
  "rag", "translation", "vision", "agents",
];

export default function Recommender() {
  const [task, setTask] = useState("coding");
  const [priority, setPriority] = useState("balanced");
  const [openOnly, setOpenOnly] = useState(false);
  const [reqs, setReqs] = useState(100000);
  const [recos, setRecos] = useState<ModelReco[]>([]);
  const [tools, setTools] = useState<Tool[]>([]);
  const [useCase, setUseCase] = useState("rag");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const runModels = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.recommendModels({
        task,
        priority,
        open_source_only: openOnly,
        monthly_requests: reqs,
        top_k: 3,
      });
      setRecos(res.recommendations);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  };

  const runTools = async () => {
    try {
      const res = await api.recommendTools(useCase);
      setTools(res.recommendations);
    } catch (e) {
      setError(String(e));
    }
  };

  return (
    <div>
      <h1>Recommender</h1>
      <p className="subtitle">
        Find the best model and tools for your task, priority, and budget.
      </p>
      {error && <div className="error">{error}</div>}

      <div className="grid cols-2">
        <div className="card">
          <h3>Model recommender</h3>
          <label>Task</label>
          <select value={task} onChange={(e) => setTask(e.target.value)}>
            {TASKS.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <label>Priority</label>
          <select value={priority} onChange={(e) => setPriority(e.target.value)}>
            <option value="quality">Quality first</option>
            <option value="balanced">Balanced</option>
            <option value="cost">Cost first</option>
          </select>
          <label>Monthly requests</label>
          <input type="number" value={reqs} onChange={(e) => setReqs(+e.target.value)} />
          <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input
              type="checkbox"
              style={{ width: "auto" }}
              checked={openOnly}
              onChange={(e) => setOpenOnly(e.target.checked)}
            />
            Open-source only
          </label>
          <div style={{ marginTop: 14 }}>
            <button onClick={runModels} disabled={loading}>
              {loading ? "Scoring…" : "Recommend models"}
            </button>
          </div>
          <div style={{ marginTop: 16 }}>
            {recos.map((r, i) => (
              <div key={r.id} className="card" style={{ marginBottom: 10 }}>
                <h3>
                  #{i + 1} {r.name}{" "}
                  {r.open_source && <span className="tag badge">open</span>}
                </h3>
                <div className="muted">{r.why}</div>
                <div style={{ marginTop: 6 }}>
                  <span className="tag">score {r.score}</span>
                  <span className="tag">${r.estimated_monthly_cost_usd}/mo</span>
                  <span className="tag">quality {r.quality_for_task}/10</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3>Tool recommender</h3>
          <label>Describe your use case</label>
          <input
            value={useCase}
            onChange={(e) => setUseCase(e.target.value)}
            placeholder="e.g. rag, evaluation, local inference, observability"
          />
          <div style={{ marginTop: 14 }}>
            <button onClick={runTools}>Recommend tools</button>
          </div>
          <div style={{ marginTop: 16 }}>
            {tools.map((t) => (
              <div key={t.id} className="card" style={{ marginBottom: 10 }}>
                <h3>
                  <a href={t.url} target="_blank" rel="noreferrer">
                    {t.name}
                  </a>{" "}
                  <span className="tag">{t.category}</span>
                </h3>
                <div className="muted">{t.description}</div>
                <div style={{ marginTop: 6 }}>
                  {t.use_cases.map((u) => (
                    <span key={u} className="tag">
                      {u}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
