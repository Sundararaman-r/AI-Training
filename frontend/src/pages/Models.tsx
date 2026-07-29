import { useEffect, useMemo, useState } from "react";
import { api, Model } from "../api";

const TASKS = [
  "chat", "coding", "reasoning", "summarization", "extraction",
  "rag", "translation", "vision", "agents",
];

export default function Models() {
  const [models, setModels] = useState<Model[]>([]);
  const [error, setError] = useState("");
  const [inTok, setInTok] = useState(1000);
  const [outTok, setOutTok] = useState(300);
  const [reqs, setReqs] = useState(100000);
  const [task, setTask] = useState("coding");
  const [openOnly, setOpenOnly] = useState(false);

  useEffect(() => {
    api.models().then(setModels).catch((e) => setError(String(e)));
  }, []);

  const rows = useMemo(() => {
    return models
      .filter((m) => (openOnly ? m.open_source : true))
      .map((m) => {
        const monthly =
          (inTok / 1e6) * m.input_cost_per_1m * reqs +
          (outTok / 1e6) * m.output_cost_per_1m * reqs;
        return { model: m, monthly };
      })
      .sort((a, b) => a.monthly - b.monthly);
  }, [models, inTok, outTok, reqs, openOnly]);

  return (
    <div>
      <h1>Model Explorer</h1>
      <p className="subtitle">
        Compare the latest models by capability, context, modality, and cost.
      </p>
      {error && <div className="error">{error}</div>}

      <div className="card" style={{ marginBottom: 20 }}>
        <h3>Cost calculator</h3>
        <div className="row">
          <div>
            <label>Avg input tokens / request</label>
            <input type="number" value={inTok} onChange={(e) => setInTok(+e.target.value)} />
          </div>
          <div>
            <label>Avg output tokens / request</label>
            <input type="number" value={outTok} onChange={(e) => setOutTok(+e.target.value)} />
          </div>
          <div>
            <label>Monthly requests</label>
            <input type="number" value={reqs} onChange={(e) => setReqs(+e.target.value)} />
          </div>
          <div>
            <label>Highlight quality for task</label>
            <select value={task} onChange={(e) => setTask(e.target.value)}>
              {TASKS.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>
        <label style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 12 }}>
          <input
            type="checkbox"
            style={{ width: "auto" }}
            checked={openOnly}
            onChange={(e) => setOpenOnly(e.target.checked)}
          />
          Open-source only
        </label>
      </div>

      <table>
        <thead>
          <tr>
            <th>Model</th>
            <th>Provider</th>
            <th>Type</th>
            <th>Context</th>
            <th>Modalities</th>
            <th>In / Out $ /1M</th>
            <th>Quality ({task})</th>
            <th>Est. monthly</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ model, monthly }) => (
            <tr key={model.id}>
              <td>
                <strong>{model.name}</strong>
                <div className="muted">{model.notes}</div>
              </td>
              <td>{model.provider}</td>
              <td>
                {model.open_source ? (
                  <span className="tag badge">open</span>
                ) : (
                  <span className="tag">proprietary</span>
                )}
              </td>
              <td>{model.context_window.toLocaleString()}</td>
              <td>{model.modalities.join(", ")}</td>
              <td>
                ${model.input_cost_per_1m} / ${model.output_cost_per_1m}
              </td>
              <td>
                <div className="score-bar">
                  <div style={{ width: `${(model.task_scores[task] ?? 0) * 10}%` }} />
                </div>
                <span className="muted">{model.task_scores[task] ?? "-"}/10</span>
              </td>
              <td>
                <strong>${monthly.toLocaleString(undefined, { maximumFractionDigits: 2 })}</strong>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
