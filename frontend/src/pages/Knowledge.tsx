import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, ArticleMeta } from "../api";

export default function Knowledge() {
  const [articles, setArticles] = useState<ArticleMeta[]>([]);
  const [q, setQ] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api.articles().then(setArticles).catch((e) => setError(String(e)));
  }, []);

  const filtered = articles.filter(
    (a) =>
      a.title.toLowerCase().includes(q.toLowerCase()) ||
      a.summary.toLowerCase().includes(q.toLowerCase()) ||
      a.tags.some((t) => t.toLowerCase().includes(q.toLowerCase()))
  );

  return (
    <div>
      <h1>Knowledge Hub</h1>
      <p className="subtitle">Structured learning content for AI engineers.</p>
      <input
        placeholder="Search articles, tags..."
        value={q}
        onChange={(e) => setQ(e.target.value)}
        style={{ maxWidth: 420, marginBottom: 20 }}
      />
      {error && <div className="error">{error}</div>}
      <div className="grid cols-2">
        {filtered.map((a) => (
          <Link key={a.slug} to={`/knowledge/${a.slug}`} className="card">
            <h3>{a.title}</h3>
            <div className="desc">{a.summary}</div>
            <div style={{ marginTop: 10 }}>
              {a.tags.map((t) => (
                <span key={t} className="tag">
                  {t}
                </span>
              ))}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
