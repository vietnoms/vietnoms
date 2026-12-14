import { getTurso } from "@/lib/turso";

/**
 * Storage for the weekly AI-visibility and keyword scan.
 * Three tables: one row per run, one per AI answer, one per keyword reading.
 */

export async function ensureVisibilityTables() {
  const db = getTurso();
  await db.batch(
    [
      `CREATE TABLE IF NOT EXISTS visibility_runs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        started_at TEXT NOT NULL DEFAULT (datetime('now')),
        finished_at TEXT,
        status TEXT NOT NULL DEFAULT 'running',
        trigger TEXT NOT NULL DEFAULT 'cron',
        notes TEXT,
        cost_usd REAL
      )`,
      `CREATE TABLE IF NOT EXISTS visibility_ai_results (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        run_id INTEGER NOT NULL,
        prompt_id TEXT NOT NULL,
        prompt TEXT NOT NULL,
        topic TEXT NOT NULL,
        engine TEXT NOT NULL,
        model TEXT NOT NULL,
        mentioned INTEGER NOT NULL DEFAULT 0,
        rank INTEGER,
        cited INTEGER NOT NULL DEFAULT 0,
        competitors TEXT NOT NULL DEFAULT '[]',
        citations TEXT NOT NULL DEFAULT '[]',
        answer TEXT,
        error TEXT
      )`,
      `CREATE INDEX IF NOT EXISTS idx_visibility_ai_run ON visibility_ai_results(run_id)`,
      `CREATE TABLE IF NOT EXISTS visibility_rankings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        run_id INTEGER NOT NULL,
        keyword TEXT NOT NULL,
        source TEXT NOT NULL,
        position REAL,
        clicks INTEGER,
        impressions INTEGER,
        in_map_pack INTEGER,
        url TEXT
      )`,
      `CREATE INDEX IF NOT EXISTS idx_visibility_rank_run ON visibility_rankings(run_id)`,
    ],
    "write"
  );
}

export async function createRun(trigger: "cron" | "manual"): Promise<number> {
  const db = getTurso();
  const res = await db.execute({
    sql: "INSERT INTO visibility_runs (trigger) VALUES (?)",
    args: [trigger],
  });
  return Number(res.lastInsertRowid);
}

export async function finishRun(
  id: number,
  status: "done" | "partial" | "failed",
  notes: string[],
  costUsd: number | null
) {
  const db = getTurso();
  await db.execute({
    sql: "UPDATE visibility_runs SET finished_at = datetime('now'), status = ?, notes = ?, cost_usd = ? WHERE id = ?",
    args: [status, notes.join("\n") || null, costUsd, id],
  });
}

export interface AiResultInput {
  promptId: string;
  prompt: string;
  topic: string;
  engine: string;
  model: string;
  mentioned: boolean;
  rank: number | null;
  cited: boolean;
  competitors: string[];
  citations: string[];
  answer: string | null;
  error: string | null;
}

export async function insertAiResults(runId: number, rows: AiResultInput[]) {
  if (!rows.length) return;
  const db = getTurso();
  await db.batch(
    rows.map((r) => ({
      sql: `INSERT INTO visibility_ai_results
        (run_id, prompt_id, prompt, topic, engine, model, mentioned, rank, cited, competitors, citations, answer, error)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        runId,
        r.promptId,
        r.prompt,
        r.topic,
        r.engine,
        r.model,
        r.mentioned ? 1 : 0,
        r.rank,
        r.cited ? 1 : 0,
        JSON.stringify(r.competitors),
        JSON.stringify(r.citations.slice(0, 20)),
        r.answer ? r.answer.slice(0, 4000) : null,
        r.error,
      ],
    })),
    "write"
  );
}

export interface RankingInput {
  keyword: string;
  source: string;
  position: number | null;
  clicks: number | null;
  impressions: number | null;
  inMapPack: boolean | null;
  url: string | null;
}

export async function insertRankings(runId: number, rows: RankingInput[]) {
  if (!rows.length) return;
  const db = getTurso();
  await db.batch(
    rows.map((r) => ({
      sql: `INSERT INTO visibility_rankings
        (run_id, keyword, source, position, clicks, impressions, in_map_pack, url)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        runId,
        r.keyword,
        r.source,
        r.position,
        r.clicks,
        r.impressions,
        r.inMapPack === null ? null : r.inMapPack ? 1 : 0,
        r.url,
      ],
    })),
    "write"
  );
}

export interface VisibilityRun {
  id: number;
  startedAt: string;
  finishedAt: string | null;
  status: string;
  trigger: string;
  notes: string | null;
  costUsd: number | null;
}

export async function listRuns(limit = 12): Promise<VisibilityRun[]> {
  const db = getTurso();
  const res = await db.execute({
    sql: `SELECT id, started_at, finished_at, status, trigger, notes, cost_usd
          FROM visibility_runs ORDER BY id DESC LIMIT ?`,
    args: [limit],
  });
  return res.rows.map((r) => ({
    id: Number(r.id),
    startedAt: r.started_at as string,
    finishedAt: (r.finished_at as string) ?? null,
    status: r.status as string,
    trigger: r.trigger as string,
    notes: (r.notes as string) ?? null,
    costUsd: r.cost_usd === null ? null : Number(r.cost_usd),
  }));
}

export interface AiResultRow {
  runId: number;
  promptId: string;
  prompt: string;
  topic: string;
  engine: string;
  mentioned: boolean;
  rank: number | null;
  cited: boolean;
  competitors: string[];
  citations: string[];
  answer: string | null;
  error: string | null;
}

function parseList(v: unknown): string[] {
  try {
    const parsed = JSON.parse((v as string) || "[]");
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export async function getAiResults(runIds: number[]): Promise<AiResultRow[]> {
  if (!runIds.length) return [];
  const db = getTurso();
  const res = await db.execute({
    sql: `SELECT run_id, prompt_id, prompt, topic, engine, mentioned, rank, cited, competitors, citations, answer, error
          FROM visibility_ai_results WHERE run_id IN (${runIds.map(() => "?").join(",")})`,
    args: runIds,
  });
  return res.rows.map((r) => ({
    runId: Number(r.run_id),
    promptId: r.prompt_id as string,
    prompt: r.prompt as string,
    topic: r.topic as string,
    engine: r.engine as string,
    mentioned: Number(r.mentioned) === 1,
    rank: r.rank === null ? null : Number(r.rank),
    cited: Number(r.cited) === 1,
    competitors: parseList(r.competitors),
    citations: parseList(r.citations),
    answer: (r.answer as string) ?? null,
    error: (r.error as string) ?? null,
  }));
}

export interface RankingRow extends RankingInput {
  runId: number;
}

export async function getRankings(runIds: number[]): Promise<RankingRow[]> {
  if (!runIds.length) return [];
  const db = getTurso();
  const res = await db.execute({
    sql: `SELECT run_id, keyword, source, position, clicks, impressions, in_map_pack, url
          FROM visibility_rankings WHERE run_id IN (${runIds.map(() => "?").join(",")})`,
    args: runIds,
  });
  return res.rows.map((r) => ({
    runId: Number(r.run_id),
    keyword: r.keyword as string,
    source: r.source as string,
    position: r.position === null ? null : Number(r.position),
    clicks: r.clicks === null ? null : Number(r.clicks),
    impressions: r.impressions === null ? null : Number(r.impressions),
    inMapPack: r.in_map_pack === null ? null : Number(r.in_map_pack) === 1,
    url: (r.url as string) ?? null,
  }));
}

/** Mark runs stuck in "running" for over an hour as failed (e.g. function timed out). */
export async function expireStaleRuns() {
  const db = getTurso();
  await db.execute(
    "UPDATE visibility_runs SET status = 'failed', notes = COALESCE(notes, 'Timed out') WHERE status = 'running' AND started_at < datetime('now', '-1 hour')"
  );
}
