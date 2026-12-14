import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import {
  ensureVisibilityTables,
  getAiResults,
  getRankings,
  listRuns,
} from "@/lib/db/visibility";
import { runVisibilityScan } from "@/lib/visibility/run";
import { gatewayToken } from "@/lib/visibility/ai";
import { gscConfigured, serperConfigured } from "@/lib/visibility/rankings";
import { ENGINES, TRACKED_PROMPTS } from "@/lib/visibility/config";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function GET() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await ensureVisibilityTables();
    const runs = await listRuns(12);
    const finished = runs.filter((r) => r.status !== "running");
    const ids = finished.map((r) => r.id);
    const [ai, rankings] = await Promise.all([getAiResults(ids), getRankings(ids)]);
    return NextResponse.json({
      runs,
      ai,
      rankings,
      setup: {
        aiGateway: Boolean(gatewayToken()),
        searchConsole: gscConfigured(),
        serper: serperConfigured(),
        questions: TRACKED_PROMPTS.length,
        engines: ENGINES.length,
      },
    });
  } catch (error) {
    console.error("Visibility GET error:", error);
    return NextResponse.json({ error: "Failed to load visibility data" }, { status: 500 });
  }
}

/** "Run scan now" from the dashboard. */
export async function POST() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const summary = await runVisibilityScan("manual");
    return NextResponse.json(summary);
  } catch (error) {
    console.error("Visibility scan error:", error);
    return NextResponse.json({ error: "Scan failed" }, { status: 500 });
  }
}
