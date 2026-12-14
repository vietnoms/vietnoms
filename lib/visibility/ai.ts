/**
 * Asks AI assistants the tracked questions through Vercel AI Gateway, with
 * live web search on, so answers reflect what each assistant would tell a
 * real person today.
 *
 * Needs AI_GATEWAY_API_KEY (or the VERCEL_OIDC_TOKEN Vercel injects when AI
 * Gateway is enabled on the project). Web searches are billed by the
 * gateway per call; see OWNER-GUIDE.md for the weekly cost estimate.
 */

import type { Engine } from "./config";
import { SYSTEM_PROMPT } from "./config";

const GATEWAY_URL = "https://ai-gateway.vercel.sh/v1/chat/completions";

export function gatewayToken(): string | null {
  return process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN || null;
}

export interface AiAnswer {
  text: string;
  citations: string[];
  costUsd: number | null;
}

const URL_RE = /https?:\/\/[^\s)\]>"']+/g;

/** Pull every source URL we can find out of a chat completion response. */
export function extractCitations(json: unknown): string[] {
  const out = new Set<string>();
  const j = json as Record<string, unknown>;
  const add = (u: unknown) => {
    if (typeof u === "string" && /^https?:\/\//.test(u)) out.add(u);
  };

  // Perplexity-style top-level arrays.
  if (Array.isArray(j?.citations)) (j.citations as unknown[]).forEach(add);
  if (Array.isArray(j?.search_results)) {
    for (const r of j.search_results as { url?: unknown }[]) add(r?.url);
  }

  const choice = (j?.choices as { message?: Record<string, unknown> }[] | undefined)?.[0];
  const msg = choice?.message;
  if (msg) {
    const annotations = msg.annotations as
      | { url?: unknown; url_citation?: { url?: unknown } }[]
      | undefined;
    if (Array.isArray(annotations)) {
      for (const a of annotations) {
        add(a?.url);
        add(a?.url_citation?.url);
      }
    }
    const content = typeof msg.content === "string" ? msg.content : "";
    for (const m of content.match(URL_RE) ?? []) add(m.replace(/[.,;:]+$/, ""));
  }
  return Array.from(out);
}

function extractCost(json: unknown): number | null {
  const j = json as Record<string, any>;
  const gw =
    j?.choices?.[0]?.message?.provider_metadata?.gateway ??
    j?.provider_metadata?.gateway ??
    j?.providerMetadata?.gateway;
  const cost = gw?.cost ?? gw?.marketCost;
  const n = typeof cost === "string" ? parseFloat(cost) : cost;
  return typeof n === "number" && Number.isFinite(n) ? n : null;
}

export async function askEngine(engine: Engine, prompt: string): Promise<AiAnswer> {
  const token = gatewayToken();
  if (!token) throw new Error("AI_GATEWAY_API_KEY is not set");

  const body: Record<string, unknown> = {
    model: engine.model,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: prompt },
    ],
    max_tokens: 700,
  };
  if (engine.search === "gateway-search") {
    body.tools = [
      { type: "vercel:perplexity_search", config: { query: prompt, max_results: 8 } },
    ];
    body.tool_choice = "required";
  }

  const res = await fetch(GATEWAY_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(90_000),
  });
  if (!res.ok) {
    const detail = (await res.text()).slice(0, 300);
    throw new Error(`${engine.model} ${res.status}: ${detail}`);
  }
  const json = await res.json();
  const text: string = json?.choices?.[0]?.message?.content ?? "";
  return { text, citations: extractCitations(json), costUsd: extractCost(json) };
}

/** Run async jobs with at most `limit` in flight. */
export async function mapLimit<T, R>(
  items: T[],
  limit: number,
  fn: (item: T) => Promise<R>
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i]);
    }
  });
  await Promise.all(workers);
  return results;
}
