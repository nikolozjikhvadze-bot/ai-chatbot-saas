import { GoogleGenAI } from "@google/genai";

const envChatModel = process.env.GEMINI_CHAT_MODEL;
export const CHAT_MODEL =
  envChatModel && !envChatModel.includes("2.5-flash-lite")
    ? envChatModel
    : "gemini-3.5-flash-lite";

export const FALLBACK_MODELS = ["gemini-3.5-flash-lite", "gemini-3.8-flash"];

export const EMBEDDING_MODEL = "gemini-embedding-2";
export const EMBEDDING_DIMENSIONS = 1536;

let client: GoogleGenAI | null = null;

export function getGemini(): GoogleGenAI {
  if (!client) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error("Missing GEMINI_API_KEY");
    client = new GoogleGenAI({ apiKey });
  }
  return client;
}

function statusOf(err: unknown): number | undefined {
  const status = (err as { status?: unknown } | null)?.status;
  if (typeof status === "number") return status;
  const msg = (err as { message?: unknown } | null)?.message;
  if (typeof msg === "string") {
    if (msg.includes("503") || msg.includes("UNAVAILABLE")) return 503;
    if (msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED")) return 429;
    if (msg.includes("404") || msg.includes("NOT_FOUND")) return 404;
  }
  return undefined;
}

export function isQuotaError(err: unknown): boolean {
  return statusOf(err) === 429;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function withRetry<T>(
  fn: () => Promise<T>,
  { retries = 3, baseMs = 900 }: { retries?: number; baseMs?: number } = {},
): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn();
    } catch (err) {
      const status = statusOf(err);
      const retryable = status === 429 || (status !== undefined && status >= 500);
      if (!retryable || attempt >= retries) throw err;
      await sleep(baseMs * 2 ** attempt + Math.random() * 250);
    }
  }
}

export async function withModelFallback<T>(
  fn: (model: string) => Promise<T>,
): Promise<T> {
  const models = Array.from(new Set([CHAT_MODEL, ...FALLBACK_MODELS]));
  let lastError: unknown;

  for (const model of models) {
    try {
      return await withRetry(() => fn(model), { retries: 2, baseMs: 800 });
    } catch (err) {
      lastError = err;
      const status = statusOf(err);
      if (status !== 503 && status !== 429 && status !== 404) {
        throw err;
      }
      console.warn(`[gemini] Model ${model} failed (${status}), trying next fallback...`);
    }
  }

  throw lastError;
}

export const ai = getGemini();