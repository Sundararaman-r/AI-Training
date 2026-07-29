---
title: Retrieval-Augmented Generation (RAG) Basics
tags: [rag, embeddings, vector-db, architecture]
summary: What RAG is, why it matters, and the standard pipeline from ingestion to grounded generation.
---

# Retrieval-Augmented Generation (RAG) Basics

RAG combines a **retriever** (search over your data) with a **generator** (an LLM) so answers are grounded in your own, up-to-date knowledge instead of only the model's training data.

## Why use RAG
- Reduces hallucination by grounding answers in retrieved facts.
- Keeps knowledge current without retraining the model.
- Lets you cite sources and control what the model can "see".
- Cheaper and faster than fine-tuning for factual/knowledge tasks.

## The pipeline
1. **Ingestion**: collect documents (docs, wikis, PDFs, tickets).
2. **Chunking**: split text into passages (e.g. 200-500 tokens) with some overlap so retrieval is granular.
3. **Embedding**: convert each chunk into a vector using an embedding model (e.g. Sentence Transformers, OpenAI embeddings).
4. **Indexing**: store vectors in a vector DB (Chroma, FAISS, Pinecone).
5. **Retrieval**: embed the user query, find the top-k most similar chunks (cosine similarity).
6. **Augmentation**: insert the retrieved chunks into the prompt as context.
7. **Generation**: the LLM answers using only the provided context, ideally with citations.

## Quality levers
- **Chunking strategy**: size and overlap strongly affect recall.
- **Embedding model**: better embeddings = better retrieval.
- **Top-k and re-ranking**: retrieve more, then re-rank for precision.
- **Prompt**: instruct the model to answer only from context and to say "I don't know".
- **Evaluation**: use Ragas or a custom eval for faithfulness and answer relevancy.

## This platform
The AI Engineer Knowledge Hub itself is a RAG app: the chatbot embeds your question, retrieves the most relevant knowledge-base passages, and answers using them—showing the sources it used.
