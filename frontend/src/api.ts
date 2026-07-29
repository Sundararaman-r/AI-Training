const BASE = import.meta.env.VITE_API_BASE || "";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`${res.status} ${res.statusText}: ${text}`);
  }
  return res.json() as Promise<T>;
}

export interface Model {
  id: string;
  name: string;
  provider: string;
  license: string;
  open_source: boolean;
  release_date: string;
  context_window: number;
  max_output_tokens: number;
  modalities: string[];
  input_cost_per_1m: number;
  output_cost_per_1m: number;
  strengths: string[];
  task_scores: Record<string, number>;
  notes: string;
}

export interface Tool {
  id: string;
  name: string;
  category: string;
  description: string;
  use_cases: string[];
  language: string[];
  license: string;
  url: string;
}

export interface ArticleMeta {
  slug: string;
  title: string;
  tags: string[];
  summary: string;
}

export interface Article extends ArticleMeta {
  content: string;
}

export interface ChatSource {
  title: string;
  slug: string;
  score: number;
  excerpt: string;
}

export interface ChatResponse {
  answer: string;
  provider: string;
  sources: ChatSource[];
}

export interface Health {
  status: string;
  articles: number;
  chunks: number;
  embedder: string | null;
  llm: {
    configured: string;
    active: string;
    openai_key_present: boolean;
    note: string;
  };
}

export interface ModelReco {
  id: string;
  name: string;
  provider: string;
  open_source: boolean;
  context_window: number;
  modalities: string[];
  quality_for_task: number;
  estimated_monthly_cost_usd: number;
  score: number;
  why: string;
}

export interface PlaygroundResult {
  model_id: string;
  model_name: string;
  provider_vendor: string;
  output: string;
  quality_for_task: number | null;
  estimated_input_tokens: number;
  estimated_output_tokens: number;
  estimated_cost_usd: number;
  generation_provider: string;
}

export const api = {
  health: () => request<Health>("/api/health"),
  models: () => request<Model[]>("/api/models"),
  tools: () => request<Tool[]>("/api/tools"),
  articles: () => request<ArticleMeta[]>("/api/knowledge"),
  article: (slug: string) => request<Article>(`/api/knowledge/${slug}`),
  chat: (question: string) =>
    request<ChatResponse>("/api/chat", {
      method: "POST",
      body: JSON.stringify({ question }),
    }),
  recommendModels: (body: Record<string, unknown>) =>
    request<{ recommendations: ModelReco[] }>("/api/recommend/models", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  recommendTools: (useCase: string) =>
    request<{ recommendations: Tool[] }>(
      `/api/recommend/tools?use_case=${encodeURIComponent(useCase)}`
    ),
  playground: (body: Record<string, unknown>) =>
    request<{ results: PlaygroundResult[] }>("/api/playground", {
      method: "POST",
      body: JSON.stringify(body),
    }),
};
