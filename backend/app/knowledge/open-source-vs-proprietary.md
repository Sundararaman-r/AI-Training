---
title: Open-Source vs Proprietary Models
tags: [models, open-source, self-hosting, tradeoffs]
summary: Trade-offs between open-weight models you can self-host and proprietary API models.
---

# Open-Source vs Proprietary Models

## Open-source / open-weight (Llama, Mistral, Qwen, Gemma)
**Pros**
- Data stays in your environment (privacy, compliance).
- No per-token vendor cost; pay only for compute.
- Full control: fine-tuning, quantization, custom deployment.
- No vendor lock-in; run anywhere (Ollama, vLLM, cloud GPUs).

**Cons**
- You own the ops: GPUs, scaling, uptime, security patches.
- Top open models still trail the best proprietary models on the hardest tasks.
- Licenses vary—check commercial-use terms (e.g. Llama community license).

## Proprietary (OpenAI, Anthropic, Google)
**Pros**
- State-of-the-art quality with zero infrastructure work.
- Fast iteration; features like tool calling, vision, prompt caching.
- Elastic scale and managed reliability.

**Cons**
- Per-token cost that grows with volume.
- Data leaves your environment (mitigated by enterprise/no-train terms).
- Vendor lock-in and model-deprecation risk.

## Choosing
- **Privacy/compliance-critical or very high volume** → lean open-source, self-hosted.
- **Highest quality, fast time-to-market, low volume** → proprietary APIs.
- **Hybrid** is common: proprietary for hard/low-volume, open-source for high-volume/sensitive workloads. A router can send each request to the right tier.
