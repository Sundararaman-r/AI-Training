import { Link } from "react-router-dom";

const features = [
  {
    to: "/knowledge",
    title: "Knowledge Hub",
    desc: "Curated, structured guides on models, prompt engineering, RAG, cost, and evaluation.",
  },
  {
    to: "/models",
    title: "Model Explorer",
    desc: "Compare latest models by capability, context, modality, and cost with a live calculator.",
  },
  {
    to: "/recommender",
    title: "Recommender",
    desc: "Get the best model and tools for your task, priority, and budget.",
  },
  {
    to: "/playground",
    title: "Prompt Playground",
    desc: "Run one prompt across multiple models and compare output, quality, and cost.",
  },
  {
    to: "/chatbot",
    title: "AI Chatbot (RAG)",
    desc: "Ask questions and get answers grounded in the knowledge base, with cited sources.",
  },
];

export default function Home() {
  return (
    <div>
      <h1>AI Engineer Knowledge Hub</h1>
      <p className="subtitle">
        An interactive + intelligent platform to help engineers keep up with AI: pick the
        right model, master prompt engineering, and build optimized prompts hands-on.
      </p>
      <div className="grid cols-3">
        {features.map((f) => (
          <Link key={f.to} to={f.to} className="card">
            <h3>{f.title}</h3>
            <div className="desc">{f.desc}</div>
          </Link>
        ))}
      </div>
      <div className="card" style={{ marginTop: 24 }}>
        <h3>Architecture</h3>
        <div className="desc">
          User Interface → Backend API (FastAPI) → NLP / Retrieval Layer → Embedding Model →
          Vector Store → Knowledge Base → LLM Provider → Response. The app runs fully offline
          with a built-in mock LLM and local TF-IDF embeddings; plug in OpenAI-compatible or
          Ollama providers for live generation.
        </div>
      </div>
    </div>
  );
}
