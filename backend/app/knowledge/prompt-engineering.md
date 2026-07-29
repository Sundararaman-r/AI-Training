---
title: Prompt Engineering Techniques
tags: [prompting, techniques, best-practices]
summary: Core prompt engineering techniques - role prompting, few-shot, chain-of-thought, structured output, and iteration.
---

# Prompt Engineering Techniques

A good prompt is **specific, structured, and grounded**. Below are the techniques every AI engineer should master.

## 1. Be specific and give context
State the goal, the audience, the format, and any constraints. Vague prompts produce vague answers. Replace "summarize this" with "summarize this in 3 bullet points for a non-technical executive".

## 2. Role / system prompting
Assign a role to steer tone and expertise: *"You are a senior security engineer reviewing code for vulnerabilities."* Put stable instructions in the system prompt.

## 3. Few-shot examples
Show 2-5 input/output examples. The model imitates the pattern. Great for formatting, classification, and style. Keep examples diverse and representative of edge cases.

## 4. Chain-of-thought (CoT)
Ask the model to reason step by step before answering for math, logic, and multi-step tasks: *"Think through the steps, then give the final answer."* For reasoning models (e.g. o3) this is handled internally—don't over-instruct.

## 5. Structured output
Request JSON or a schema and describe each field. Combine with validation (e.g. Guardrails, Pydantic) so downstream code can parse reliably.

## 6. Decomposition
Break complex tasks into smaller prompts or a pipeline (retrieve → draft → critique → revise). Smaller steps are easier to test and debug.

## 7. Ground with context (RAG)
Provide the facts the model should use and instruct it to answer *only* from the provided context and to say "I don't know" otherwise. This reduces hallucination.

## 8. Constrain and guard
Set explicit boundaries: max length, allowed values, "do not invent URLs". Add refusal instructions for out-of-scope requests.

## 9. Iterate and evaluate
Prompt engineering is empirical. Keep a small eval set, change one thing at a time, and compare outputs across models in the Prompt Playground.

## Anti-patterns
- Overloading a single prompt with many unrelated tasks.
- Relying on the model to "remember" earlier constraints—repeat critical ones.
- Assuming a prompt that works on one model works identically on another.
