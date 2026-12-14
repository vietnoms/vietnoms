/**
 * One full visibility scan: ask every engine every tracked prompt, read
 * keyword positions, store it all. Called by the weekly cron and by the
 * "Run scan now" button on /admin/visibility.
 */

import {
  BRAND_DOMAIN,
  BRAND_NAMES,
  COMPETITORS,
  ENGINES,
  TRACKED_KEYWORDS,
  TRACKED_PROMPTS,
} from "./config";
import { askEngine, gatewayToken, mapLimit } from "./ai";
import { detect } from "./detect";
import { fetchSearchConsole, fetchSerper, gscConfigured, serperConfigured } from "./rankings";
import {
  createRun,
  ensureVisibilityTables,
  expireStaleRuns,
  finishRun,
  insertAiResults,
  insertRankings,
  type AiResultInput,
} from "@/lib/db/visibility";

export interface ScanSummary {
  runId: number;
  status: "done" | "partial" | "failed";
  aiAnswers: number;
  aiErrors: number;
  mentioned: number;
  keywords: number;
  notes: string[];
}

export async function runVisibilityScan(trigger: "cron" | "manual"): Promise<ScanSummary> {
  await ensureVisibilityTables();
  await expireStaleRuns();
  const runId = await createRun(trigger);
  const notes: string[] = [];
  let hadError = false;
  let costTotal: number | null = null;

  // --- AI answers ---
  const aiRows: AiResultInput[] = [];
  if (!gatewayToken()) {
    notes.push("AI scan skipped: AI_GATEWAY_API_KEY is not set.");
  } else {
    const jobs = TRACKED_PROMPTS.flatMap((p) => ENGINES.map((e) => ({ p, e })));
    const results = await mapLimit(jobs, 6, async ({ p, e }): Promise<AiResultInput> => {
      try {
        const ans = await askEngine(e, p.prompt);
        if (ans.costUsd !== null) costTotal = (costTotal ?? 0) + ans.costUsd;
        const d = detect(
          ans.text,
          { brandNames: BRAND_NAMES, brandDomain: BRAND_DOMAIN, competitors: COMPETITORS },
          ans.citations
        );
        return {
          promptId: p.id,
          prompt: p.prompt,
          topic: p.topic,
          engine: e.label,
          model: e.model,
          ...d,
          citations: ans.citations,
          answer: ans.text,
          error: null,
        };
      } catch (err) {
        return {
          promptId: p.id,
          prompt: p.prompt,
          topic: p.topic,
          engine: e.label,
          model: e.model,
          mentioned: false,
          rank: null,
          cited: false,
          competitors: [],
          citations: [],
          answer: null,
          error: err instanceof Error ? err.message.slice(0, 300) : String(err),
        };
      }
    });
    aiRows.push(...results);
    await insertAiResults(runId, aiRows);
  }

  // --- Keyword positions ---
  let keywordCount = 0;
  if (gscConfigured()) {
    try {
      const rows = await fetchSearchConsole(TRACKED_KEYWORDS);
      await insertRankings(runId, rows);
      keywordCount += rows.length;
    } catch (err) {
      hadError = true;
      notes.push(`Search Console: ${err instanceof Error ? err.message : String(err)}`);
    }
  } else {
    notes.push("Search Console skipped: GSC_CLIENT_EMAIL / GSC_PRIVATE_KEY not set.");
  }
  if (serperConfigured()) {
    try {
      const rows = await fetchSerper(TRACKED_KEYWORDS);
      await insertRankings(runId, rows);
      keywordCount += rows.length;
    } catch (err) {
      hadError = true;
      notes.push(`Live Google check: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  const aiErrors = aiRows.filter((r) => r.error).length;
  const aiOk = aiRows.length - aiErrors;
  const status: ScanSummary["status"] =
    aiOk === 0 && keywordCount === 0 ? "failed" : aiErrors > 0 || hadError ? "partial" : "done";
  if (aiErrors) notes.push(`${aiErrors} AI answers failed; see the per-question table.`);

  await finishRun(runId, status, notes, costTotal);
  return {
    runId,
    status,
    aiAnswers: aiOk,
    aiErrors,
    mentioned: aiRows.filter((r) => r.mentioned).length,
    keywords: keywordCount,
    notes,
  };
}
