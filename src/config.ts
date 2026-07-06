/**
 * Configuration for Ollama Code from Scratch.
 *
 * This file centralizes all configuration values. In later chapters,
 * this will grow to include tool settings, memory paths, permission
 * modes, and more.
 *
 * For now, it defines the local Ollama endpoint, model, context window,
 * and output token settings.
 */

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const DEFAULT_OLLAMA_BASE_URL = "http://127.0.0.1:11434";
const DEFAULT_OLLAMA_MODEL = "llama3.2";
const DEFAULT_MAX_TOKENS = 1024;
const DEFAULT_CONTEXT_WINDOW = 8192;

loadDotEnv();

export const config = {
  /**
   * Ollama's local server URL.
   * Start it with: ollama serve
   */
  ollama: {
    baseURL: normalizeBaseURL(
      process.env.OLLAMA_BASE_URL ?? DEFAULT_OLLAMA_BASE_URL
    ),
  },

  /**
   * The local Ollama model to use.
   * Pull the default with: ollama pull llama3.2
   * You can also try coding-focused models such as qwen2.5-coder:7b.
   */
  model: process.env.OLLAMA_MODEL ?? DEFAULT_OLLAMA_MODEL,

  /**
   * Maximum number of tokens the model can generate in a response.
   * 1024 tokens is roughly 750 words. Increase for longer responses.
   */
  maxTokens: parsePositiveInteger(
    process.env.OLLAMA_MAX_TOKENS,
    DEFAULT_MAX_TOKENS
  ),

  /**
   * Context window requested from Ollama via the num_ctx option.
   * Local models vary, so keep this configurable.
   */
  contextWindow: parsePositiveInteger(
    process.env.OLLAMA_CONTEXT_WINDOW,
    DEFAULT_CONTEXT_WINDOW
  ),

  /**
   * The system prompt version. We'll track this as it evolves.
   * Chapter 1: Single sentence.
   * Chapter 3: Full system prompt with environment detection.
   */
  systemPromptVersion: "0.1.0",
} as const;

/**
 * Local Ollama runs are free at the provider API layer.
 * This keeps the later cost-estimation shape without paid-provider prices.
 */
export const pricing = {
  input: 0,
  output: 0,
  cacheWrite: 0,
  cacheRead: 0,
} as const;

function loadDotEnv(path = ".env"): void {
  const envPath = resolve(process.cwd(), path);
  if (!existsSync(envPath)) return;

  const lines = readFileSync(envPath, "utf8").split(/\r?\n/);

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const separatorIndex = trimmed.indexOf("=");
    if (separatorIndex === -1) continue;

    const key = trimmed.slice(0, separatorIndex).trim();
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) continue;
    if (process.env[key] !== undefined) continue;

    process.env[key] = stripOptionalQuotes(
      trimmed.slice(separatorIndex + 1).trim()
    );
  }
}

function stripOptionalQuotes(value: string): string {
  const isSingleQuoted = value.startsWith("'") && value.endsWith("'");
  const isDoubleQuoted = value.startsWith('"') && value.endsWith('"');
  return isSingleQuoted || isDoubleQuoted ? value.slice(1, -1) : value;
}

function normalizeBaseURL(url: string): string {
  return url.replace(/\/+$/, "");
}

function parsePositiveInteger(
  value: string | undefined,
  fallback: number
): number {
  if (value === undefined) return fallback;

  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}
