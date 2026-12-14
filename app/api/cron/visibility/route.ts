import { NextRequest, NextResponse } from "next/server";
import { runVisibilityScan } from "@/lib/visibility/run";

/**
 * Weekly AI-visibility and keyword scan (vercel.json, Mondays).
 * Results show at /admin/visibility.
 */
export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const summary = await runVisibilityScan("cron");
    return NextResponse.json({ ...summary, timestamp: new Date().toISOString() });
  } catch (error) {
    console.error("Visibility scan failed:", error);
    return NextResponse.json({ error: "Scan failed" }, { status: 500 });
  }
}
