/**
 * Ollama Code from Scratch - Chapter 2: The Anatomy of Context
 *
 * WHAT'S NEW IN THIS CHAPTER:
 *   - Interactive CLI loop (readline-based)
 *   - Token counting and budget display
 *   - Message builder for structured message creation
 *   - Per-turn and session-level token tracking
 *   - Context window utilization display
 *
 * CONTEXT ENGINEERING CONCEPTS:
 *   - Chat message format (system, user, assistant roles)
 *   - Tokens as the atomic unit of context
 *   - Context windows as the fundamental constraint
 *   - Token budget awareness
 *
 * Usage:
 *   npm start
 *
 * Type a message and press Enter to chat. Type "quit" to exit.
 * After each response, token usage is displayed.
 */

import * as readline from "node:readline";
import { config } from "./config.js";
import {
  MessageBuilder,
  toOllamaMessage,
  type Message,
  type OllamaMessage,
} from "./core/messages.js";
import {
  TokenTracker,
  estimateTokens,
  calculateBudget,
  formatTokenCount,
  contextUtilization,
} from "./core/tokens.js";

type OllamaChatRequest = {
  model: string;
  messages: OllamaMessage[];
  stream: false;
  options: {
    num_ctx: number;
    num_predict: number;
  };
};

type OllamaChatResponse = {
  model: string;
  message?: {
    role: "assistant";
    content: string;
  };
  done?: boolean;
  done_reason?: string;
  prompt_eval_count?: number;
  eval_count?: number;
};

// -----------------------------------------------------------------------
// Initialize
// -----------------------------------------------------------------------

const tokenTracker = new TokenTracker();

// The system prompt is still simple for now. Chapter 3 will expand this
// into a full system prompt with environment detection.
const SYSTEM_PROMPT = "You are a helpful coding assistant. Be concise.";

// -----------------------------------------------------------------------
// Ollama Client
// -----------------------------------------------------------------------

async function createChatCompletion(
  messages: Message[]
): Promise<OllamaChatResponse> {
  const request: OllamaChatRequest = {
    model: config.model,
    messages: messages.map(toOllamaMessage),
    stream: false,
    options: {
      num_ctx: config.contextWindow,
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

function getMeasuredTokenCount(
  measuredCount: number | undefined,
  fallbackEstimate: number
): number {
  return measuredCount ?? fallbackEstimate;
}

// -----------------------------------------------------------------------
// Interactive CLI
//
// CONTEXT ENGINEERING CONCEPT: Single-Turn Interaction
//
// In this chapter, each exchange is a single turn: one user message,
// one assistant response. The model has NO memory of previous turns.
// Every API call is independent. The model sees only the system
// prompt and the current user message.
//
// In Chapter 4, we will add conversation history to create the
// ILLUSION of memory by resending all previous messages each turn.
// -----------------------------------------------------------------------

async function chat(userInput: string): Promise<string> {
  const systemMessage = MessageBuilder.system(SYSTEM_PROMPT);
  const userMessage = MessageBuilder.user(userInput);

  // Estimate input tokens before the API call
  const estimatedInput =
    estimateTokens(SYSTEM_PROMPT) + estimateTokens(userInput);

  const message = await createChatCompletion([
    systemMessage,
    userMessage,
  ]);

  const responseText =
    message.message?.content.trim() || "(no text response)";

  const estimatedOutput = estimateTokens(responseText);
  const inputTokens = getMeasuredTokenCount(
    message.prompt_eval_count,
    estimatedInput
  );
  const outputTokens = getMeasuredTokenCount(
    message.eval_count,
    estimatedOutput
  );

  // Record measured token usage from the API response when present.
  tokenTracker.recordUsage({
    inputTokens,
    outputTokens,
  });

  // Display token usage for this turn
  const budget = calculateBudget();
  const totalThisTurn = inputTokens + outputTokens;
  const utilization = contextUtilization(inputTokens);

  console.log();
  console.log(
    `  Tokens: ${inputTokens} in -> ${outputTokens} out (${totalThisTurn} total)`
  );
  console.log(
    `  Estimate was: ~${estimatedInput} tokens (measured: ${inputTokens})`
  );
  console.log(
    `  Window: ${formatTokenCount(inputTokens)} / ${formatTokenCount(budget.total)} (${utilization.toFixed(1)}% used)`
  );
  console.log();

  return responseText;
}

// -----------------------------------------------------------------------
// Main - CLI Loop
// -----------------------------------------------------------------------

async function main(): Promise<void> {
  const budget = calculateBudget();

  console.log("=".repeat(60));
  console.log("  Ollama Code from Scratch - Chapter 2");
  console.log("  The Anatomy of Context");
  console.log("=".repeat(60));
  console.log();
  console.log(`  Model:          ${config.model}`);
  console.log(`  Endpoint:       ${config.ollama.baseURL}`);
  console.log(
    `  Context window: ${formatTokenCount(budget.total)} tokens`
  );
  console.log(
    `  Max output:     ${formatTokenCount(budget.reservedForOutput)} tokens`
  );
  console.log(
    `  Input budget:   ${formatTokenCount(budget.availableForInput)} tokens`
  );
  console.log();
  console.log("  Type a message to chat. Type 'quit' to exit.");
  console.log(
    "  Each message is independent (no conversation memory yet)."
  );
  console.log("-".repeat(60));
  console.log();

  // Set up readline for interactive input
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const prompt = (): void => {
    rl.question("You: ", async (input) => {
      const trimmed = input.trim();

      // Exit conditions
      if (!trimmed) {
        prompt();
        return;
      }

      if (
        trimmed.toLowerCase() === "quit" ||
        trimmed.toLowerCase() === "exit"
      ) {
        console.log();
        console.log("-".repeat(60));
        console.log(tokenTracker.formatSessionSummary());
        console.log("-".repeat(60));
        console.log();
        console.log(
          "  Chapter 2 complete. Next: Ch 3 - System Prompts"
        );
        console.log();
        rl.close();
        return;
      }

      try {
        const response = await chat(trimmed);
        console.log(`Ollama: ${response}`);
        console.log();
      } catch (error) {
        if (error instanceof Error) {
          console.error(`Error: ${error.message}`);

          if (
            error.message.includes("fetch failed") ||
            error.message.includes("ECONNREFUSED") ||
            error.message.includes("ECONNRESET")
          ) {
            console.error("Hint: Make sure Ollama is running.");
            console.error("  ollama serve");
          } else if (error.message.toLowerCase().includes("model")) {
            console.error(
              `Hint: Pull the configured model with: ollama pull ${config.model}`
            );
          }
        }
        console.log();
      }

      prompt();
    });
  };

  prompt();
}

main().catch((error: Error) => {
  console.error("Fatal error:", error.message);
  process.exit(1);
});
