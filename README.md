# Ollama Code from Scratch - Chapter 2

**The Anatomy of Context: Messages, Tokens, and Windows**

> Tag: `ch02-anatomy-of-context` | Version: `0.2.0`

---

## What's New in This Chapter

Building on Chapter 1's first local API call, this chapter adds:

- **Message builder** (`core/messages.ts`) - structured message creation with type safety
- **Token counter** (`core/tokens.ts`) - estimation, tracking, budget calculation, and local cost reporting
- **Interactive CLI** - readline-based input loop with per-turn token display
- **Session tracking** - cumulative token usage across multiple exchanges

## Context Engineering Concepts

- **Chat message format** - system, user, and assistant roles and how they structure context
- **Tokens** - the atomic unit of context; how text becomes tokens; why counts matter
- **Context windows** - the hard limit on how much context a local model can process
- **Token budgets** - allocating finite window space across system prompt, tools, history, and output
- **The "lost in the middle" problem** - why position within the context window affects attention

## Run It

```bash
npm install
ollama pull llama3.2
ollama serve
npm start
```

The project reads these optional `.env` values:

```bash
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=llama3.2
OLLAMA_MAX_TOKENS=1024
OLLAMA_CONTEXT_WINDOW=8192
```

For a coding-focused model, try:

```bash
ollama pull qwen2.5-coder:7b
```

Then set:

```bash
OLLAMA_MODEL=qwen2.5-coder:7b
```

## Expected Output

```text
============================================================
  Ollama Code from Scratch - Chapter 2
  The Anatomy of Context
============================================================

  Model:          llama3.2
  Endpoint:       http://127.0.0.1:11434
  Context window: 8.2K tokens
  Max output:     1.0K tokens
  Input budget:   7.2K tokens

  Type a message to chat. Type 'quit' to exit.
  Each message is independent (no conversation memory yet).
------------------------------------------------------------

You: What are tokens in the context of LLMs?

  Tokens: 43 in -> 95 out (138 total)
  Estimate was: ~23 tokens (measured: 43)
  Window: 43 / 8.2K (0.5% used)

Ollama: Tokens are the basic units that LLMs process...

You: quit

------------------------------------------------------------
Session Token Usage:
  API calls:      1
  Input tokens:   43
  Output tokens:  95
  Total tokens:   138
  Local API cost: $0.0000
------------------------------------------------------------

  Chapter 2 complete. Next: Ch 3 - System Prompts
```

Exact wording, token counts, and timings vary by local model and hardware.

## Key Limitation

Each message is **independent**. The model has no memory of previous turns. If you ask a follow-up question, it will not know what you talked about before. Chapter 4 will fix this by maintaining conversation history.

## Project Structure

```text
ollama-from-scratch/
├── src/
│   ├── index.ts              # Interactive CLI with token display
│   ├── config.ts             # Ollama endpoint, model, and token config
│   └── core/
│       ├── messages.ts       # Message types and builder
│       └── tokens.ts         # Token counting and tracking
├── package.json              # v0.2.0
├── tsconfig.json
├── .env.example
├── .gitignore
├── README.md
└── LICENSE
```
