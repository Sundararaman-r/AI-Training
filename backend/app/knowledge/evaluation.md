---
title: Evaluating LLM Outputs and Prompts
tags: [evaluation, testing, quality, metrics]
summary: How to build eval sets and measure LLM/prompt quality with automatic and human methods.
---

# Evaluating LLM Outputs and Prompts

You cannot improve prompts or compare models reliably without evaluation. Treat prompts like code: version them and test them.

## 1. Build an eval set
Collect 20-100 representative inputs with expected outputs or acceptance criteria. Include edge cases and failure modes you have seen in production.

## 2. Choose metrics
- **Exact / rule-based**: for classification, extraction, JSON validity, regex, contains-keyword.
- **Reference-based**: similarity to a gold answer (embedding similarity, ROUGE/BLEU for summaries/translation).
- **LLM-as-judge**: a strong model grades outputs against a rubric (correctness, relevance, tone). Fast and scalable but validate against human labels.
- **RAG-specific**: faithfulness (answer supported by context), context relevancy, answer relevancy (see Ragas).

## 3. Compare fairly
Change one variable at a time (prompt OR model OR temperature). Run every candidate on the same eval set. The Prompt Playground's multi-model compare view is built for this.

## 4. Human review
For high-stakes outputs, keep a human-in-the-loop review and periodically audit automatic metrics against human judgment.

## 5. Monitor in production
Log inputs/outputs, sample for review, and track quality drift over time with observability tooling. Re-run evals whenever you change a prompt or upgrade a model.

## Checklist
- [ ] Eval set with expected outputs
- [ ] At least one automatic metric
- [ ] Same inputs across all candidates
- [ ] Cost and latency captured alongside quality
- [ ] Results versioned with the prompt
