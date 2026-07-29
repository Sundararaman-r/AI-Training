import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, Article } from "../api";
import { renderMarkdown } from "../markdown";

export default function ArticlePage() {
  const { slug } = useParams();
  const [article, setArticle] = useState<Article | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!slug) return;
    api.article(slug).then(setArticle).catch((e) => setError(String(e)));
  }, [slug]);

  if (error) return <div className="error">{error}</div>;
  if (!article) return <div className="spinner">Loading…</div>;

  return (
    <div>
      <Link to="/knowledge" className="muted">
        ← Back to Knowledge Hub
      </Link>
      <div style={{ marginTop: 12 }}>
        {article.tags.map((t) => (
          <span key={t} className="tag">
            {t}
          </span>
        ))}
      </div>
      <article
        className="article-body"
        dangerouslySetInnerHTML={{ __html: renderMarkdown(article.content) }}
      />
    </div>
  );
}
