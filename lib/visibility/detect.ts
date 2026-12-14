/**
 * Pure text analysis for the visibility scan: does an answer recommend
 * Vietnoms, where in the list, does it cite vietnoms.com, and which
 * competitors does it name. No I/O here so it is easy to test.
 */

export interface Detection {
  mentioned: boolean;
  /** 1 = Vietnoms was the first place named; null when not named. */
  rank: number | null;
  cited: boolean;
  competitors: string[];
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Loose name matcher: case-insensitive, tolerant of curly apostrophes and hyphens vs spaces. */
function nameRegex(name: string): RegExp {
  const pattern = escapeRegExp(name.toLowerCase())
    .replace(/'/g, "['’]?")
    .replace(/\\-| /g, "[\\s\\-]?");
  return new RegExp(`(^|[^a-z0-9])${pattern}($|[^a-z0-9])`, "i");
}

function firstIndex(text: string, name: string): number {
  const m = nameRegex(name).exec(text);
  return m ? m.index : -1;
}

export function detect(
  answer: string,
  opts: { brandNames: string[]; brandDomain: string; competitors: string[] },
  citations: string[] = []
): Detection {
  const text = answer || "";

  const brandPos = opts.brandNames
    .map((n) => firstIndex(text, n))
    .filter((i) => i >= 0)
    .sort((a, b) => a - b)[0];
  const mentioned = brandPos !== undefined;

  const found = opts.competitors
    .map((name) => ({ name, pos: firstIndex(text, name) }))
    .filter((c) => c.pos >= 0)
    .sort((a, b) => a.pos - b.pos);

  let rank: number | null = null;
  if (mentioned) {
    rank = found.filter((c) => c.pos < (brandPos as number)).length + 1;
  }

  const domain = opts.brandDomain.toLowerCase();
  const cited =
    text.toLowerCase().includes(domain) ||
    citations.some((u) => u.toLowerCase().includes(domain));

  return { mentioned, rank, cited, competitors: found.map((c) => c.name) };
}

export interface ShareRow {
  key: string;
  total: number;
  mentioned: number;
  cited: number;
  /** Average rank among answers that named Vietnoms. */
  avgRank: number | null;
}

/** Roll detections up by a key (engine or prompt). */
export function shareOfVoice(
  rows: { key: string; mentioned: boolean; cited: boolean; rank: number | null }[]
): ShareRow[] {
  const map = new Map<string, { total: number; mentioned: number; cited: number; ranks: number[] }>();
  for (const r of rows) {
    const e = map.get(r.key) ?? { total: 0, mentioned: 0, cited: 0, ranks: [] };
    e.total++;
    if (r.mentioned) e.mentioned++;
    if (r.cited) e.cited++;
    if (r.rank !== null) e.ranks.push(r.rank);
    map.set(r.key, e);
  }
  return Array.from(map.entries()).map(([key, e]) => ({
    key,
    total: e.total,
    mentioned: e.mentioned,
    cited: e.cited,
    avgRank: e.ranks.length ? e.ranks.reduce((a, b) => a + b, 0) / e.ranks.length : null,
  }));
}
