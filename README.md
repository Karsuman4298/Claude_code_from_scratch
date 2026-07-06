# Ollama Code from Scratch

**Build an AI Coding Agent from Scratch - Learning Context Engineering Step by Step with a free local Ollama model**

This is a local-Ollama adaptation of the *Context Engineering: Build an AI Coding Agent from Scratch* project. Every chapter teaches a **context engineering** concept and immediately implements it in code. By the end, you'll have built a functional AI coding agent while keeping model calls on your own machine.

---

## What is Context Engineering?

> **Context engineering** is the art and science of designing, assembling, and managing every piece of information that flows into and around a large language model, including system prompts, tools, memory, retrieval, conversation history, compression, and orchestration.

The prompt is one small part. Context engineering is the whole system.

---

## Current Progress

| Chapter | Title | Tag | Status |
|---------|-------|-----|--------|
| **1** | The Context Engineering Manifesto | `ch01-manifesto` | **Current** |
| 2 | The Anatomy of Context: Messages, Tokens, and Windows | `ch02-anatomy-of-context` | Upcoming |
| 3 | System Prompts: Programming the Brain | `ch03-system-prompts` | Upcoming |
| 4 | Conversation Management | `ch04-conversation-management` | Upcoming |
| 5 | Tool Use: Teaching LLMs to Act | `ch05-tool-use` | Upcoming |
| 6 | The Agent Loop | `ch06-agent-loop` | Upcoming |
| 7 | File Operations: Read, Write, Edit | `ch07-file-operations` | Upcoming |
| 8 | Shell Integration: The Bash Tool | `ch08-shell-integration` | Upcoming |
| 9 | Search and Retrieval Tools | `ch09-search-retrieval` | Upcoming |
| 10 | Context Window Management | `ch10-context-management` | Upcoming |
| 11 | Memory Systems | `ch11-memory-systems` | Upcoming |
| 12 | Dynamic Context Assembly | `ch12-dynamic-context` | Upcoming |
| 13 | Local Performance Optimization | `ch13-local-optimization` | Upcoming |
| 14 | Sub-Agents and Orchestration | `ch14-sub-agents` | Upcoming |
| 15 | Planning and Reasoning | `ch15-planning-reasoning` | Upcoming |
| 16 | Permissions and Safety | `ch16-permissions-safety` | Upcoming |
| 17 | Streaming and User Experience | `ch17-streaming-ux` | Upcoming |
| 18 | Hooks and Extensibility | `ch18-hooks-extensibility` | Upcoming |
| 19 | Git Integration | `ch19-git-integration` | Upcoming |
| 20 | MCP: The Model Context Protocol | `ch20-mcp` | Upcoming |
| 21 | Putting It All Together | `ch21-complete` | Upcoming |

---

## Quick Start

### Prerequisites

- **Node.js 18+** - [Download](https://nodejs.org)
- **Ollama** - [Download](https://ollama.com)
- **A local model** - the default config uses `llama3.2`
- **Git** - for following along with chapter tags

### Setup

```bash
# Install dependencies
npm install

# Pull the default free local model
ollama pull llama3.2

# Start Ollama if it is not already running
ollama serve

# Optional: copy local settings and change the model or endpoint
cp .env.example .env

# Run the current chapter
npm start
```

The project reads these optional `.env` values:

```bash
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=llama3.2
OLLAMA_MAX_TOKENS=1024
```

For a coding-focused model, try:

```bash
ollama pull qwen2.5-coder:7b
```

Then set:

```bash
OLLAMA_MODEL=qwen2.5-coder:7b
```

---

## Chapter 1: The Context Engineering Manifesto

**Concepts covered:**
- What is context engineering? Definition, scope, and why it matters
- Context vs. prompt - the critical distinction
- The Context Engineering Stack: system prompts, tools, memory, retrieval, orchestration
- LLMs are stateless functions - context is everything
- The five principles: explicit, finite, positional, fresh, quality > quantity

**What we build:**
- Project setup with TypeScript and a local Ollama API call
- First request to Ollama's `/api/chat` endpoint
- Local token/evaluation count reporting

**Run it:**

```bash
npm start
```

**Expected output shape:**

```text
============================================================
  Ollama Code from Scratch - Chapter 1
  The Context Engineering Manifesto
============================================================

Making our first local Ollama API call...

Response:
------------------------------------------------------------
Context engineering is the practice of designing and managing the
complete information environment that surrounds a large language model...
------------------------------------------------------------

Token Usage:
  Input tokens:  33
  Output tokens: 72
  Total tokens:  105

Response Metadata:
  Model:         llama3.2
  Stop reason:   stop
  Endpoint:      http://127.0.0.1:11434
  Total time:    1.25s

============================================================
  Chapter 1 complete. Next: Ch 2 - Tokens & Windows
============================================================
```

Exact wording, token counts, and timings vary by local model and hardware.

---

## Project Structure

```text
ollama-from-scratch/
├── src/
│   ├── index.ts       # Entry point - first local Ollama API call
│   └── config.ts      # Configuration for endpoint, model, and token limit
├── package.json
├── tsconfig.json
├── .env.example       # Local Ollama settings
├── .gitignore
└── README.md
```

---

## The Five-Stage Roadmap

| Stage | Chapters | You'll Build | Milestone |
|-------|----------|-------------|-----------|
| **1. Foundations** | 1-4 | Context basics, system prompts, conversations | Interactive CLI chatbot |
| **2. Tools & Agency** | 5-9 | Tool use, agent loop, file ops, search | Functioning coding agent |
| **3. Context Intelligence** | 10-13 | Compression, memory, assembly, local optimization | Smart agent with memory |
| **4. Advanced Patterns** | 14-17 | Sub-agents, planning, permissions, streaming | Professional agent |
| **5. Production** | 18-21 | Hooks, git, MCP, full integration | Complete v1.0.0 |

---

## Notes

- No paid provider API key is required.
- No paid model API is called.
- Ollama must be running locally before `npm start` can complete.
- `.env` is ignored by Git and is only used for local machine settings.

---

## License

MIT License. See [LICENSE](LICENSE) for details.
