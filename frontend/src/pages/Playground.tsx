import { useEffect, useState } from "react";
import { api, Model, PlaygroundResult } from "../api";

export default function Playground() {
  const [models, setModels] = useState<Model[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [system, setSystem] = useState("You are a helpful, concise AI assistant.");
  const [prompt, setPrompt] = useState("Explain retrieval-augmented generation to a new engineer.");
  const [task, setTask] = useState("chat");
  const [results, setResults] = useState<PlaygroundResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.models().then((m) => {
      setModels(m);
      setSelected([m[0]?.id, m[1]?.id].filter(Boolean) as string[]);
    });
  }, []);

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const run = async () => {
    if (!selected.length) {
      setError("Select at least one model to compare.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await api.playground({
        prompt,
        system,
        task,
        model_ids: selected,
      });
      setResults(res.results);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>Prompt Playground</h1>
      <p className="subtitle">
        Run one prompt across multiple models and compare output, quality, and cost side by side.
      </p>

      <div className="card">
        <label>System prompt</label>
        <textarea value={system} onChange={(e) => setSystem(e.target.value)} style={{ minHeight: 70 }} />
        <label>Prompt</label>
        <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} />
        <label>Task type (for quality scoring)</label>
        <select value={task} onChange={(e) => setTask(e.target.value)} style={{ maxWidth: 240 }}>
          {["chat", "coding", "reasoning", "summarization", "rag", "extraction"].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <label>Models to compare</label>
        <div className="pill-row">
          {models.map((m) => (
            <span
              key={m.id}
              className={`pill ${selected.includes(m.id) ? "selected" : ""}`}
              onClick={() => toggle(m.id)}
            >
              {m.name}
            </span>
          ))}
        </div>
        <div style={{ marginTop: 12 }}>
          <button onClick={run} disabled={loading}>
            {loading ? "Running…" : "Compare"}
          </button>
        </div>
        {error && <div className="error">{error}</div>}
      </div>

      {results.length > 0 && (
        <div className="grid cols-2" style={{ marginTop: 20 }}>
          {results.map((r) => (
            <div key={r.model_id} className="card">
              <h3>
                {r.model_name} <span className="tag">{r.provider_vendor}</span>
              </h3>
              <div className="row" style={{ marginBottom: 10 }}>
                <span className="tag">quality {r.quality_for_task ?? "-"}/10</span>
                <span className="tag">~${r.estimated_cost_usd} / call</span>
                <span className="tag">
                  {r.estimated_input_tokens}in / {r.estimated_output_tokens}out tok
                </span>
              </div>
              <div className="bubble bot" style={{ maxWidth: "100%" }}>
                {r.output}
              </div>
              <div className="muted" style={{ marginTop: 8 }}>
                generated via: {r.generation_provider}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
