/**
 * Token Counting Utility - Chapter 2
 *
 * CONTEXT ENGINEERING CONCEPT: Tokens and Context Windows
 *
 * Tokens are the atomic unit of context. Every piece of information
 * that flows into an LLM, such as system prompts, messages, tool
 * definitions, and file contents, is measured in tokens. Understanding
 * token counts is essential for context engineering because:
 *
 *   1. Context windows have fixed token limits.
 *   2. Local models still have memory and latency constraints.
 *   3. Token budget must be allocated across competing needs:
 *      system prompt + tools + memory + history + current turn + output
 *
 * This module provides token estimation and budget tracking.
 *
 * NOTE: We use a character-based estimator because exact tokenization
 * is model-specific. Ollama returns prompt and generation evaluation
 * counts after each chat call, which we use for precise tracking.
 */

import { config, pricing } from "../config.js";

// -----------------------------------------------------------------------
// Token Estimation
//
// Exact tokenization requires the model's specific tokenizer.
// For planning and budgeting, we use a well-known heuristic:
//   English text: ~4 characters per token
//   Code: ~3.5 characters per token (shorter identifiers, symbols)
//   JSON/structured data: ~3 characters per token (lots of punctuation)
//
// These are approximations. The Ollama response gives measured counts.
// -----------------------------------------------------------------------

/** Characters per token ratio for different content types. */
const CHARS_PER_TOKEN = {
  text: 4,
  code: 3.5,
  json: 3,
} as const;

type ContentType = keyof typeof CHARS_PER_TOKEN;

/**
 * Estimate token count for a string.
 *
 * This is a heuristic, not exact. Use it for planning and budget
 * estimation. The API response provides measured counts.
 *
 * @param text - The text to estimate tokens for
 * @param type - The type of content (affects the ratio)
 * @returns Estimated token count
 */
export function estimateTokens(
  text: string,
  type: ContentType = "text"
): number {
  if (!text) return 0;
  const ratio = CHARS_PER_TOKEN[type];
  return Math.ceil(text.length / ratio);
}

// -----------------------------------------------------------------------
// Context Window Size
//
// Local Ollama models vary by architecture and runtime configuration.
// We request the configured context window with num_ctx in index.ts.
// -----------------------------------------------------------------------

/**
 * Get the context window size configured for the current local model.
 */
export function getContextWindowSize(): number {
  return config.contextWindow;
}

// -----------------------------------------------------------------------
// Token Usage Tracking
//
// After each API call, Ollama reports prompt_eval_count and eval_count.
// This tracker accumulates usage across a session for local budget
// monitoring.
// -----------------------------------------------------------------------

export interface TokenUsage {
  inputTokens: number;
  outputTokens: number;
}

export interface SessionUsage {
  totalInputTokens: number;
  totalOutputTokens: number;
  totalTokens: number;
  apiCalls: number;
  estimatedCost: number;
}

/**
 * Tracks token usage across an entire session.
 *
 * CONTEXT ENGINEERING INSIGHT: Understanding your token usage pattern
 * is the first step toward optimization. Are you spending most tokens
 * on the system prompt? On tool results? On conversation history? This
 * tracker reveals the pattern.
 */
export class TokenTracker {
  private totalInput: number = 0;
  private totalOutput: number = 0;
  private callCount: number = 0;
  private history: TokenUsage[] = [];

  /**
   * Record token usage from an API response.
   */
  recordUsage(usage: TokenUsage): void {
    this.totalInput += usage.inputTokens;
    this.totalOutput += usage.outputTokens;
    this.callCount += 1;
    this.history.push(usage);
  }

  /**
   * Get the cumulative session usage with cost estimate.
   */
  getSessionUsage(): SessionUsage {
    const inputCost = (this.totalInput / 1_000_000) * pricing.input;
    const outputCost = (this.totalOutput / 1_000_000) * pricing.output;

    return {
      totalInputTokens: this.totalInput,
      totalOutputTokens: this.totalOutput,
      totalTokens: this.totalInput + this.totalOutput,
      apiCalls: this.callCount,
      estimatedCost: inputCost + outputCost,
    };
  }

  /**
   * Get the usage history for analysis.
   */
  getHistory(): readonly TokenUsage[] {
    return this.history;
  }

  /**
   * Format session usage for CLI display.
   */
  formatSessionSummary(): string {
    const usage = this.getSessionUsage();
    const lines = [
      "Session Token Usage:",
      `  API calls:      ${usage.apiCalls}`,
      `  Input tokens:   ${usage.totalInputTokens.toLocaleString()}`,
      `  Output tokens:  ${usage.totalOutputTokens.toLocaleString()}`,
      `  Total tokens:   ${usage.totalTokens.toLocaleString()}`,
      `  Local API cost: $${usage.estimatedCost.toFixed(4)}`,
    ];
    return lines.join("\n");
  }
}

// -----------------------------------------------------------------------
// Context Budget
//
// CONTEXT ENGINEERING CONCEPT: Budget Allocation
//
// The context window is a fixed resource. We must allocate it:
//
//   System prompt + tools + memory + conversation history
//   + current turn + reserved response space
//
// In Chapter 10, we'll build a full context manager that enforces
// these budgets. For now, we just define them.
// -----------------------------------------------------------------------

export interface ContextBudget {
  total: number;
  reservedForOutput: number;
  availableForInput: number;
}

/**
 * Calculate the context budget for the current model.
 *
 * We reserve space for the model's output so the input never exceeds
 * what the model can actually process.
 */
export function calculateBudget(): ContextBudget {
  const total = getContextWindowSize();
  const reservedForOutput = config.maxTokens;
  const availableForInput = total - reservedForOutput;

  return {
    total,
    reservedForOutput,
    availableForInput,
  };
}

/**
 * Format a token count as a human-readable string.
 * e.g., 150000 -> "150K", 1234 -> "1.2K"
 */
export function formatTokenCount(count: number): string {
  if (count >= 1_000_000) {
    return `${(count / 1_000_000).toFixed(1)}M`;
  }
  if (count >= 1_000) {
    return `${(count / 1_000).toFixed(1)}K`;
  }
  return count.toString();
}

/**
 * Calculate the percentage of the context window used.
 */
export function contextUtilization(tokensUsed: number): number {
  const windowSize = getContextWindowSize();
  return (tokensUsed / windowSize) * 100;
}
