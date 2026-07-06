/**
 * Ollama Code from Scratch - Chapter 1: The Context Engineering Manifesto
 *
 * Our first local API call to Ollama's chat endpoint.
 * This is the simplest possible context: a brief system prompt
 * and a single user message. Everything else in this book builds
 * upon this foundation.
 *
 * Usage:
 *   npm start
 *
 * Prerequisites:
 *   - Ollama installed and running locally
 *   - A local model pulled, for example: ollama pull llama3.2
 *   - npm install completed
 */

import { config } from "./config.js";

type OllamaRole = "system" | "user" | "assistant";

type OllamaChatMessage = {
  role: OllamaRole;
  content: string;
};

type OllamaChatRequest = {
  model: string;
  messages: OllamaChatMessage[];
  stream: false;
  options: {
    num_predict: number;
  };
};

type OllamaChatResponse = {
  model: string;
  created_at?: string;
  message?: {
    role: "assistant";
    content: string;
  };
  done?: boolean;
  done_reason?: string;
  total_duration?: number;
  load_duration?: number;
  prompt_eval_count?: number;
  eval_count?: number;
};

async function createChatCompletion(
  messages: OllamaChatMessage[]
): Promise<OllamaChatResponse> {
  const request: OllamaChatRequest = {
    model: config.model,
    messages,
    stream: false,
    options: {
      num_predict: config.maxTokens,
    },
  };

  const response = await fetch(`${config.ollama.baseURL}/api/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(
      `Ollama API request failed (${response.status} ${response.statusText}): ${errorBody}`
    );
  }

  return (await response.json()) as OllamaChatResponse;
}

function formatCount(value: number | undefined): string {
  return value === undefined ? "n/a" : value.toLocaleString();
}

function formatDuration(nanoseconds: number | undefined): string {
  if (nanoseconds === undefined) return "n/a";
  return `${(nanoseconds / 1_000_000_000).toFixed(2)}s`;
}

async function main(): Promise<void> {
  console.log("=".repeat(60));
  console.log("  Ollama Code from Scratch - Chapter 1");
  console.log("  The Context Engineering Manifesto");
  console.log("=".repeat(60));
  console.log();

  // -----------------------------------------------------------------
  // THE API CALL
  //
  // This is the fundamental operation. Every interaction with Ollama
  // goes through the local /api/chat endpoint. The parameters define
  // the CONTEXT that the model receives:
  //
  //   model       -> which local Ollama model to use
  //   num_predict -> maximum output tokens the model can generate
  //   messages    -> system instructions and conversation history
  //
  // In later chapters, we will add:
  //   tools      -> tool definitions (Ch 5)
  //   stream     -> streaming responses (Ch 17)
  //   metadata   -> request metadata
  // -----------------------------------------------------------------

  console.log("Making our first local Ollama API call...\n");

  const message = await createChatCompletion([
    {
      role: "system",
      content: "You are a helpful coding assistant.",
    },
    {
      role: "user",
      content: "What is context engineering? Answer in 2-3 sentences.",
    },
  ]);

  // -----------------------------------------------------------------
  // RESPONSE PROCESSING
  //
  // Ollama returns the assistant reply at response.message.content
  // when stream is false. Later, streaming mode will return one chunk
  // at a time from the same endpoint.
  // -----------------------------------------------------------------

  const assistantText = message.message?.content.trim();

  if (assistantText) {
    console.log("Response:");
    console.log("-".repeat(60));
    console.log(assistantText);
    console.log("-".repeat(60));
  }

  // -----------------------------------------------------------------
  // TOKEN USAGE
  //
  // Ollama reports local prompt and generation evaluation counts.
  // These are useful for understanding context size even though this
  // local setup has no per-token API billing.
  // -----------------------------------------------------------------

  const inputTokens = message.prompt_eval_count;
  const outputTokens = message.eval_count;
  const totalTokens =
    inputTokens === undefined || outputTokens === undefined
      ? undefined
      : inputTokens + outputTokens;

  console.log();
  console.log("Token Usage:");
  console.log(`  Input tokens:  ${formatCount(inputTokens)}`);
  console.log(`  Output tokens: ${formatCount(outputTokens)}`);
  console.log(`  Total tokens:  ${formatCount(totalTokens)}`);
  console.log();
  console.log("Response Metadata:");
  console.log(`  Model:         ${message.model || config.model}`);
  console.log(`  Stop reason:   ${message.done_reason ?? "done"}`);
  console.log(`  Endpoint:      ${config.ollama.baseURL}`);
  console.log(`  Total time:    ${formatDuration(message.total_duration)}`);

  // -----------------------------------------------------------------
  // WHAT'S NOT HERE YET
  //
  // This is the simplest possible context. Here's what we'll add:
  //
  //   Ch 2  -> Token counting and an interactive CLI
  //   Ch 3  -> A real system prompt with environment detection
  //   Ch 4  -> Multi-turn conversation history management
  //   Ch 5  -> Tool definitions (Read, Write, Edit, Bash, Grep...)
  //   Ch 6  -> The agent loop (think -> act -> observe -> repeat)
  //   Ch 10 -> Context compression for long sessions
  //   Ch 11 -> Persistent memory (AGENT.md, auto-memory)
  //   Ch 12 -> Dynamic context assembly pipeline
  //   Ch 13 -> Local performance optimization
  //   Ch 16 -> Permission system and safety checks
  //   Ch 17 -> Streaming for real-time output
  // -----------------------------------------------------------------

  console.log();
  console.log("=".repeat(60));
  console.log("  Chapter 1 complete. Next: Ch 2 - Tokens & Windows");
  console.log("=".repeat(60));
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);

  console.error("Error:", message);

  if (
    message.includes("fetch failed") ||
    message.includes("ECONNREFUSED") ||
    message.includes("ECONNRESET")
  ) {
    console.error("\nHint: Make sure Ollama is installed and running.");
    console.error("  ollama serve");
    console.error(`  ollama pull ${config.model}`);
  } else if (message.toLowerCase().includes("model")) {
    console.error("\nHint: Make sure the configured model exists locally.");
    console.error(`  ollama pull ${config.model}`);
  }

  process.exit(1);
});
