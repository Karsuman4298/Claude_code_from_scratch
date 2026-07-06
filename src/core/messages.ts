/**
 * Message Types and Builder - Chapter 2
 *
 * CONTEXT ENGINEERING CONCEPT: Chat Message Format
 *
 * Ollama's chat endpoint structures context as an array of message
 * objects. Each message has a `role` that determines how the model
 * interprets it:
 *
 *   - "system"    -> high-priority instructions
 *   - "user"      -> human input
 *   - "assistant" -> model output
 *
 * Understanding this format is essential because the messages array IS
 * the context. What you put in it, and how you structure it, determines
 * everything the model knows and can do.
 */

// -----------------------------------------------------------------------
// Type aliases for clarity
// -----------------------------------------------------------------------

/** The role of a message in Ollama's chat format. */
export type Role = "system" | "user" | "assistant";

/** A text content block, the simplest structured content form. */
export type TextBlock = {
  type: "text";
  text: string;
};

/** A future tool call request from the model. */
export type ToolUseBlock = {
  type: "tool_use";
  id: string;
  name: string;
  input: unknown;
};

/** A future tool result returned to the model. */
export type ToolResultBlock = {
  type: "tool_result";
  tool_use_id: string;
  content: string;
};

/** Content within a message: text today, tool structures later. */
export type ContentBlock = TextBlock | ToolUseBlock | ToolResultBlock;

/** A single message in the conversation. */
export type Message = {
  role: Role;
  content: string | ContentBlock[];
};

/** The shape Ollama expects in /api/chat requests. */
export type OllamaMessage = {
  role: Role;
  content: string;
};

// -----------------------------------------------------------------------
// Message Builder
//
// A fluent API for constructing messages. This keeps message creation
// clean and consistent throughout the codebase.
//
// Usage:
//   const msg = MessageBuilder.user("Hello, Ollama!");
//   const msg = MessageBuilder.assistant("I can help with that.");
// -----------------------------------------------------------------------

export const MessageBuilder = {
  /**
   * Create a system message with text content.
   *
   * System messages define the model's identity, behavior, and rules.
   */
  system(text: string): Message {
    return {
      role: "system",
      content: text,
    };
  },

  /**
   * Create a user message with text content.
   *
   * User messages represent human input. In the context hierarchy,
   * they sit below system instructions but above tool results.
   */
  user(text: string): Message {
    return {
      role: "user",
      content: text,
    };
  },

  /**
   * Create an assistant message with text content.
   *
   * Assistant messages represent the model's previous responses.
   * Including them in the messages array gives the model "memory"
   * of what it said before, even though it is actually stateless.
   */
  assistant(text: string): Message {
    return {
      role: "assistant",
      content: text,
    };
  },

  /**
   * Create a user message with structured content blocks.
   *
   * Later chapters will use structured content for tool results.
   */
  userWithBlocks(blocks: ContentBlock[]): Message {
    return {
      role: "user",
      content: blocks,
    };
  },

  /**
   * Create an assistant message with structured content blocks.
   *
   * Later chapters will use structured content for tool calls.
   */
  assistantWithBlocks(blocks: ContentBlock[]): Message {
    return {
      role: "assistant",
      content: blocks,
    };
  },
};

// -----------------------------------------------------------------------
// Message Utilities
// -----------------------------------------------------------------------

/**
 * Extract all displayable text content from a message.
 *
 * Messages can contain multiple content blocks. This utility extracts
 * and joins all text-like blocks into a single string, which is useful
 * for display, logging, and sending simple content to Ollama.
 */
export function getMessageText(message: Message): string {
  if (typeof message.content === "string") {
    return message.content;
  }

  return message.content
    .map((block) => {
      if (block.type === "text") return block.text;
      if (block.type === "tool_result") return block.content;
      return `[tool_use: ${block.name}]`;
    })
    .join("\n");
}

/**
 * Convert our local message shape to the simple Ollama chat shape.
 */
export function toOllamaMessage(message: Message): OllamaMessage {
  return {
    role: message.role,
    content: getMessageText(message),
  };
}

/**
 * Count the number of content blocks in a message by type.
 *
 * Useful for understanding the composition of a message:
 * how many text blocks, how many tool_use blocks, etc.
 */
export function countBlocksByType(
  message: Message
): Record<string, number> {
  if (typeof message.content === "string") {
    return { text: 1 };
  }

  const counts: Record<string, number> = {};
  for (const block of message.content) {
    counts[block.type] = (counts[block.type] || 0) + 1;
  }
  return counts;
}

/**
 * Format a message for display in the CLI.
 *
 * Shows the role and a preview of the content, useful for debugging
 * and for our interactive CLI.
 */
export function formatMessageForDisplay(
  message: Message,
  maxLength: number = 100
): string {
  const text = getMessageText(message);
  const truncated =
    text.length > maxLength ? text.slice(0, maxLength) + "..." : text;
  const roleLabel =
    message.role === "user"
      ? "You"
      : message.role === "assistant"
        ? "Ollama"
        : "System";
  return `${roleLabel}: ${truncated}`;
}
