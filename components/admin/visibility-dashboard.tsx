"use client";

import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, RefreshCw } from "lucide-react";

interface Run {
  id: number;
  startedAt: string;
  finishedAt: string | null;
  status: string;
  trigger: string;
  notes: string | null;
  costUsd: number | null;
}

interface AiRow {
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

interface RankRow {
  runId: number;
  keyword: string;
  source: string;
  position: number | null;
  clicks: number | null;
  impressions: number | null;
  inMapPack: boolean | null;
  url: string | null;
}

interface Data {
  runs: Run[];
  ai: AiRow[];
  rankings: RankRow[];
  setup: {
    aiGateway: boolean;
    searchConsole: boolean;
    serper: boolean;
    questions: number;
    engines: number;
  };
}

function pct(n: number, d: number) {
  return d ? Math.round((n / d) * 100) : 0;
}

function shortDate(iso: string) {
  return new Date(iso.replace(" ", "T") + "Z").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "America/Los_Angeles",
  });
}

export function VisibilityDashboard() {
  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [openAnswer, setOpenAnswer] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/visibility");
      if (!res.ok) throw new Error();
      setData(await res.json());
    } catch {
      setMessage("Couldn't load visibility data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const runNow = async () => {
    setScanning(true);
    setMessage("Scanning. This takes a few minutes.");
    try {
      const res = await fetch("/api/admin/visibility", { method: "POST" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Scan failed");
      setMessage(
        `Scan finished: Vietnoms named in ${json.mentioned} of ${json.aiAnswers} AI answers.` +
          (json.notes?.length ? " " + json.notes.join(" ") : "")
      );
      await load();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Scan failed");
    } finally {
      setScanning(false);
    }
  };

  const finishedRuns = useMemo(
    () => (data?.runs ?? []).filter((r) => r.status !== "running"),
    [data]
  );
  const latest = finishedRuns[0];
  const previous = finishedRuns[1];

  const latestAi = useMemo(
    () => (data?.ai ?? []).filter((r) => r.runId === latest?.id && !r.error),
    [data, latest]
  );
  const prevAi = useMemo(
    () => (data?.ai ?? []).filter((r) => r.runId === previous?.id && !r.error),
    [data, previous]
  );

  const engines = useMemo(
    () => Array.from(new Set(latestAi.map((r) => r.engine))),
    [latestAi]
  );
  const prompts = useMemo(() => {
    const seen = new Map<string, string>();
    latestAi.forEach((r) => seen.set(r.promptId, r.prompt));
    return Array.from(seen.entries());
  }, [latestAi]);

  const competitorBoard = useMemo(() => {
    const counts = new Map<string, number>();
    latestAi.forEach((r) => r.competitors.forEach((c) => counts.set(c, (counts.get(c) ?? 0) + 1)));
    const vietnoms = latestAi.filter((r) => r.mentioned).length;
    return [["Vietnoms", vietnoms] as [string, number], ...Array.from(counts.entries())]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);
  }, [latestAi]);

  const trend = useMemo(() => {
    return [...finishedRuns]
      .reverse()
      .map((run) => {
        const rows = (data?.ai ?? []).filter((r) => r.runId === run.id && !r.error);
        return {
          id: run.id,
          date: shortDate(run.startedAt),
          share: pct(rows.filter((r) => r.mentioned).length, rows.length),
          n: rows.length,
        };
      })
      .filter((t) => t.n > 0);
  }, [finishedRuns, data]);

  const keywordRows = useMemo(() => {
    const cur = (data?.rankings ?? []).filter((r) => r.runId === latest?.id);
    const prev = (data?.rankings ?? []).filter((r) => r.runId === previous?.id);
    return cur.map((r) => {
      const p = prev.find((x) => x.keyword === r.keyword && x.source === r.source);
      return { ...r, prevPosition: p?.position ?? null };
    });
  }, [data, latest, previous]);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
      </div>
    );
  }
  if (!data) return <p className="text-red-400">{message}</p>;

  const { setup } = data;
  const mentioned = latestAi.filter((r) => r.mentioned).length;
  const cited = latestAi.filter((r) => r.cited).length;
  const prevMentioned = prevAi.filter((r) => r.mentioned).length;
  const share = pct(mentioned, latestAi.length);
  const prevShare = prevAi.length ? pct(prevMentioned, prevAi.length) : null;

  return (
    <div className="space-y-8">
      {/* Setup + run */}
      <Card className="bg-gray-900 border-gray-800">
        <CardContent className="p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm text-gray-300 space-y-1">
              <SetupLine ok={setup.aiGateway} label="AI assistants (AI Gateway)" missing="Add AI_GATEWAY_API_KEY in Vercel" />
              <SetupLine ok={setup.searchConsole} label="Google Search Console" missing="Add GSC_CLIENT_EMAIL and GSC_PRIVATE_KEY" />
              <SetupLine ok={setup.serper} label="Live Google positions (optional)" missing="Add SERPER_API_KEY" optional />
            </div>
            <Button onClick={runNow} disabled={scanning || (!setup.aiGateway && !setup.searchConsole && !setup.serper)}>
              {scanning ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCw className="h-4 w-4 mr-2" />}
              Run scan now
            </Button>
          </div>
          <p className="text-xs text-gray-500">
            Each scan asks {setup.questions} questions to {setup.engines} assistants with live web search
            ({setup.questions * setup.engines} answers).
            {latest?.costUsd != null && ` Last scan cost about $${latest.costUsd.toFixed(2)}.`}
          </p>
          {message && <p className="text-sm text-amber-300">{message}</p>}
          {latest?.notes && <p className="text-xs text-gray-500 whitespace-pre-line">{latest.notes}</p>}
        </CardContent>
      </Card>

      {!latest ? (
        <p className="text-gray-400">No scans yet. Once the keys above are set, press Run scan now or wait for Monday.</p>
      ) : (
        <>
          {/* Headline numbers */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Stat
              label="AI answers that recommend Vietnoms"
              value={`${share}%`}
              sub={`${mentioned} of ${latestAi.length}${prevShare !== null ? ` · was ${prevShare}%` : ""}`}
            />
            <Stat label="Answers that link vietnoms.com" value={`${cited}`} sub={`of ${latestAi.length}`} />
            <Stat label="Last scan" value={shortDate(latest.startedAt)} sub={latest.status} />
          </div>

          {/* Trend */}
          {trend.length > 1 && (
            <Section title="Share of AI answers naming Vietnoms, by week">
              <div className="flex items-end gap-2 h-32">
                {trend.map((t) => (
                  <div key={t.id} className="flex-1 flex flex-col items-center justify-end h-full">
                    <span className="text-xs text-gray-300 mb-1">{t.share}%</span>
                    <div className="w-full bg-amber-500/80 rounded-t" style={{ height: `${Math.max(t.share, 2)}%` }} />
                    <span className="text-[10px] text-gray-500 mt-1">{t.date}</span>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* Per engine */}
          <Section title="By assistant">
            <table className="w-full text-sm">
              <thead className="text-gray-400 text-left">
                <tr>
                  <th className="py-2">Assistant</th>
                  <th>Recommends Vietnoms</th>
                  <th>Links vietnoms.com</th>
                  <th>Avg. spot when named</th>
                </tr>
              </thead>
              <tbody className="text-gray-200">
                {engines.map((e) => {
                  const rows = latestAi.filter((r) => r.engine === e);
                  const ranks = rows.filter((r) => r.rank !== null).map((r) => r.rank as number);
                  return (
                    <tr key={e} className="border-t border-gray-800">
                      <td className="py-2">{e}</td>
                      <td>{rows.filter((r) => r.mentioned).length} / {rows.length}</td>
                      <td>{rows.filter((r) => r.cited).length}</td>
                      <td>{ranks.length ? `#${(ranks.reduce((a, b) => a + b, 0) / ranks.length).toFixed(1)}` : "–"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Section>

          {/* Per question */}
          <Section title="By question (click a cell to read the answer)">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-gray-400 text-left">
                  <tr>
                    <th className="py-2 pr-4">Question</th>
                    {engines.map((e) => (
                      <th key={e} className="px-2 whitespace-nowrap">{e.split(" ")[0]}</th>
                    ))}
                    <th className="pl-2">Named instead</th>
                  </tr>
                </thead>
                <tbody className="text-gray-200">
                  {prompts.map(([id, prompt]) => {
                    const rows = latestAi.filter((r) => r.promptId === id);
                    const others = new Map<string, number>();
                    rows.forEach((r) => r.competitors.forEach((c) => others.set(c, (others.get(c) ?? 0) + 1)));
                    const top = Array.from(others.entries()).sort((a, b) => b[1] - a[1]).slice(0, 3);
                    return (
                      <Fragment key={id}>
                        <tr className="border-t border-gray-800 align-top">
                          <td className="py-2 pr-4 max-w-xs">{prompt}</td>
                          {engines.map((e) => {
                            const r = rows.find((x) => x.engine === e);
                            const key = `${id}|${e}`;
                            return (
                              <td key={e} className="px-2">
                                <button
                                  className={`rounded px-2 py-0.5 text-xs ${
                                    r?.mentioned ? "bg-green-900 text-green-300" : "bg-gray-800 text-gray-400"
                                  }`}
                                  onClick={() => setOpenAnswer(openAnswer === key ? null : key)}
                                >
                                  {r?.mentioned ? `#${r.rank}${r.cited ? " ↗" : ""}` : "no"}
                                </button>
                              </td>
                            );
                          })}
                          <td className="pl-2 text-gray-400">{top.map(([n]) => n).join(", ") || "–"}</td>
                        </tr>
                        {engines.map((e) => {
                          const key = `${id}|${e}`;
                          if (openAnswer !== key) return null;
                          const r = rows.find((x) => x.engine === e);
                          return (
                            <tr key={key}>
                              <td colSpan={engines.length + 2} className="pb-3">
                                <div className="rounded bg-gray-950 border border-gray-800 p-3 text-xs text-gray-300 whitespace-pre-wrap">
                                  <div className="text-gray-500 mb-2">{e}</div>
                                  {r?.answer || "No answer stored."}
                                  {r?.citations?.length ? (
                                    <div className="mt-2 text-gray-500">Sources: {r.citations.join("  ")}</div>
                                  ) : null}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-gray-500 mt-2">#n is where Vietnoms appears among the places named. ↗ means the answer linked vietnoms.com.</p>
          </Section>

          {/* Competitors */}
          <Section title="Who gets recommended most (latest scan)">
            <ul className="text-sm space-y-1">
              {competitorBoard.map(([name, count]) => (
                <li key={name} className="flex items-center gap-3">
                  <span className={`w-44 ${name === "Vietnoms" ? "text-amber-300 font-semibold" : "text-gray-300"}`}>{name}</span>
                  <div className="h-2 bg-gray-700 rounded flex-1">
                    <div
                      className={`h-2 rounded ${name === "Vietnoms" ? "bg-amber-500" : "bg-gray-400"}`}
                      style={{ width: `${pct(count, latestAi.length)}%` }}
                    />
                  </div>
                  <span className="w-10 text-right text-gray-400">{count}</span>
                </li>
              ))}
            </ul>
          </Section>

          {/* Keywords */}
          <Section title="Google keyword positions">
            {keywordRows.length === 0 ? (
              <p className="text-sm text-gray-400">
                No keyword data yet. Connect Search Console (free) or add a Serper key to fill this in.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-gray-400 text-left">
                    <tr>
                      <th className="py-2">Keyword</th>
                      <th>Source</th>
                      <th>Position</th>
                      <th>Change</th>
                      <th>Clicks</th>
                      <th>Impressions</th>
                      <th>Map pack</th>
                    </tr>
                  </thead>
                  <tbody className="text-gray-200">
                    {keywordRows.map((r) => {
                      const change =
                        r.position !== null && r.prevPosition !== null ? r.prevPosition - r.position : null;
                      return (
                        <tr key={`${r.source}|${r.keyword}`} className="border-t border-gray-800">
                          <td className="py-2">{r.keyword}</td>
                          <td className="text-gray-400">{r.source === "gsc" ? "Search Console (7-day avg)" : "Live, San Jose"}</td>
                          <td>{r.position !== null ? r.position : "not in top results"}</td>
                          <td className={change === null ? "text-gray-500" : change > 0 ? "text-green-400" : change < 0 ? "text-red-400" : "text-gray-400"}>
                            {change === null ? "–" : change > 0 ? `▲ ${change.toFixed(1)}` : change < 0 ? `▼ ${Math.abs(change).toFixed(1)}` : "same"}
                          </td>
                          <td>{r.clicks ?? "–"}</td>
                          <td>{r.impressions ?? "–"}</td>
                          <td>{r.inMapPack === null ? "–" : r.inMapPack ? "yes" : "no"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Section>
        </>
      )}
    </div>
  );
}

function SetupLine({ ok, label, missing, optional }: { ok: boolean; label: string; missing: string; optional?: boolean }) {
  return (
    <div>
      <span className={ok ? "text-green-400" : optional ? "text-gray-500" : "text-amber-400"}>{ok ? "●" : "○"}</span>{" "}
      {label}
      {!ok && <span className="text-gray-500"> · {missing}</span>}
    </div>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <Card className="bg-gray-900 border-gray-800">
      <CardContent className="p-5">
        <div className="text-xs text-gray-400">{label}</div>
        <div className="text-3xl font-bold text-white mt-1">{value}</div>
        {sub && <div className="text-xs text-gray-500 mt-1">{sub}</div>}
      </CardContent>
    </Card>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-lg font-semibold text-white mb-3">{title}</h2>
      {children}
    </div>
  );
}
