import { useState } from "react";
import { api, ChatSource } from "../api";

interface Message {
  role: "user" | "bot";
  text: string;
  sources?: ChatSource[];
}

const SUGGESTIONS = [
  "How do I choose the right LLM for a task?",
  "What is RAG and why use it?",
  "How can I reduce LLM cost?",
  "Give me prompt engineering techniques.",
];

export default function Chatbot() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const send = async (text: string) => {
    if (!text.trim()) return;
    setMessages((m) => [...m, { role: "user", text }]);
    setInput("");
    setLoading(true);
    try {
      const res = await api.chat(text);
      setMessages((m) => [
        ...m,
        { role: "bot", text: res.answer, sources: res.sources },
      ]);
    } catch (e) {
      setMessages((m) => [...m, { role: "bot", text: `Error: ${String(e)}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>AI Chatbot (RAG)</h1>
      <p className="subtitle">
        Answers grounded in the knowledge base using retrieval-augmented generation.
      </p>

      <div className="pill-row">
        {SUGGESTIONS.map((s) => (
          <span key={s} className="pill" onClick={() => send(s)}>
            {s}
          </span>
        ))}
      </div>

      <div className="chat-window" style={{ marginTop: 16 }}>
        {messages.map((m, i) => (
          <div key={i} className={`bubble ${m.role}`}>
            {m.text}
            {m.sources && m.sources.length > 0 && (
              <div className="sources">
                <strong>Sources:</strong>
                {m.sources.map((s, j) => (
                  <div key={j} className="source-item">
                    {s.title} (score {s.score}): {s.excerpt}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
        {loading && <div className="bubble bot spinner">Thinking…</div>}
      </div>

      <div className="row">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send(input)}
          placeholder="Ask about models, prompting, RAG, cost, evaluation…"
        />
        <button style={{ flex: "0 0 auto" }} onClick={() => send(input)} disabled={loading}>
          Send
        </button>
      </div>
    </div>
  );
}
