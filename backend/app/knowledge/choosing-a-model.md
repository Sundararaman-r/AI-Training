---
title: How to Choose the Right LLM for a Task
tags: [models, selection, cost, strategy]
summary: A decision framework for picking an LLM based on task type, quality, latency, context length, and cost.
---

# How to Choose the Right LLM for a Task

Choosing a model is a trade-off between **quality, latency, context length, modality, and cost**. Work through these steps:

## 1. Define the task type
- **Chat / assistants**: general models (GPT-4o, Claude 3.5 Sonnet) or cheaper ones (GPT-4o mini) for high volume.
- **Coding**: Claude 3.5 Sonnet and Qwen2.5 72B score highest; GPT-4o is a strong all-rounder.
- **Deep reasoning / math / planning**: reasoning models such as o3.
- **Long documents**: prefer large context windows (Gemini 1.5 Pro at 2M tokens, Claude at 200k).
- **Multimodal (image/audio/video)**: GPT-4o (text+image+audio), Gemini 1.5 Pro (adds video).
- **Extraction / classification at scale**: small, cheap models (GPT-4o mini, Claude 3 Haiku, Llama 3.2 3B).

## 2. Decide open-source vs proprietary
- **Open-source (Llama, Mistral, Qwen)** when you need self-hosting, data privacy, no per-token vendor cost, or customization/fine-tuning.
- **Proprietary (OpenAI, Anthropic, Google)** when you want top-tier quality with zero ops burden.

## 3. Check the hard constraints
- **Context window**: does the input fit? Add headroom for the prompt + output.
- **Modality**: does it accept the input types you need (images, audio)?
- **Max output tokens**: enough for the longest expected response.
- **Latency**: reasoning models and very large models are slower.

## 4. Estimate cost
Cost = (input_tokens / 1M × input_price) + (output_tokens / 1M × output_price). Multiply by requests/month. Use the Model Explorer's cost calculator to compare.

## 5. Prototype and evaluate
Never pick on benchmarks alone. Build a small eval set of real examples, run 2-3 candidate models in the Prompt Playground, and compare quality vs cost.

## Rule of thumb
Start with the cheapest model that plausibly works, measure quality on your eval set, and only move up in capability/cost if quality is insufficient.
