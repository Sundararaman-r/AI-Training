---
title: Cost Optimization for LLM Applications
tags: [cost, optimization, tokens, caching]
summary: Practical techniques to cut LLM cost - model tiering, prompt/token reduction, caching, and batching.
---

# Cost Optimization for LLM Applications

LLM cost is driven by **tokens processed × price per token × request volume**. Optimize each factor.

## 1. Right-size the model (tiering)
Use the cheapest model that meets quality. Route easy requests to small models (GPT-4o mini, Haiku, Llama 3.2 3B) and escalate only hard ones to flagships. A classifier or heuristic router can decide.

## 2. Reduce tokens
- Trim system prompts and remove redundant instructions.
- Retrieve fewer, higher-quality chunks in RAG (better embeddings + re-ranking).
- Summarize or compress long histories instead of resending full transcripts.
- Cap `max_output_tokens` to what you actually need.

## 3. Cache
- **Exact/semantic caching**: reuse answers for repeated or near-duplicate queries.
- **Prompt caching**: many providers discount repeated prompt prefixes (system prompt, few-shot examples).

## 4. Batch and stream
- Batch offline jobs (some providers offer ~50% batch discounts).
- Stream responses to improve perceived latency without changing cost.

## 5. Measure
Track tokens and cost per feature with observability (e.g. Langfuse). You cannot optimize what you do not measure.

## Example
A support bot handling 100k requests/month at ~1k input + 300 output tokens:
- GPT-4o: 100k×(1000/1e6×$2.5 + 300/1e6×$10) = **$550/mo**
- GPT-4o mini: 100k×(1000/1e6×$0.15 + 300/1e6×$0.6) = **$33/mo**

Tiering most traffic to the mini model can cut cost by 90%+ while keeping the flagship for the hard 10%.
