/**
 * Google keyword positions, from two optional sources:
 *
 * 1. Google Search Console (free, real data): average position, clicks and
 *    impressions for every query vietnoms.com showed up for. Needs a Google
 *    Cloud service account added as a user on the Search Console property:
 *    GSC_CLIENT_EMAIL, GSC_PRIVATE_KEY, and GSC_SITE_URL
 *    (defaults to "sc-domain:vietnoms.com").
 *
 * 2. Serper.dev (paid per search, about $1 per 1,000): the live Google
 *    position for each tracked keyword as seen from San Jose, including the
 *    map pack. Needs SERPER_API_KEY.
 *
 * Either one can be missing; the scan skips what isn't set up.
 */

import { createSign } from "crypto";
import { BRAND_DOMAIN, BRAND_NAMES } from "./config";

export interface KeywordPosition {
  keyword: string;
  source: "gsc" | "serper";
  /** Average (GSC) or live (Serper) organic position. Null = not in results checked. */
  position: number | null;
  clicks: number | null;
  impressions: number | null;
  /** Serper only: Vietnoms appears in Google's map pack. */
  inMapPack: boolean | null;
  url: string | null;
}

// ---------- Search Console ----------

export function gscConfigured(): boolean {
  return Boolean(process.env.GSC_CLIENT_EMAIL && process.env.GSC_PRIVATE_KEY);
}

function b64url(input: Buffer | string): string {
  return Buffer.from(input).toString("base64").replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
}

async function gscAccessToken(): Promise<string> {
  const email = process.env.GSC_CLIENT_EMAIL as string;
  const key = (process.env.GSC_PRIVATE_KEY as string).replace(/\\n/g, "\n");
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = b64url(
    JSON.stringify({
      iss: email,
      scope: "https://www.googleapis.com/auth/webmasters.readonly",
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    })
  );
  const signer = createSign("RSA-SHA256");
  signer.update(`${header}.${claims}`);
  const signature = b64url(signer.sign(key));
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${header}.${claims}.${signature}`,
    }),
  });
  if (!res.ok) throw new Error(`Search Console sign-in failed: ${res.status}`);
  const json = await res.json();
  return json.access_token as string;
}

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/**
 * Last 7 full days of Search Console data (it lags about 3 days).
 * Returns every tracked keyword (null position if no impressions) plus the
 * top queries by impressions, so new keywords show up on the dashboard.
 */
export async function fetchSearchConsole(trackedKeywords: string[], topN = 40): Promise<KeywordPosition[]> {
  const site = process.env.GSC_SITE_URL || `sc-domain:${BRAND_DOMAIN}`;
  const token = await gscAccessToken();
  const end = new Date(Date.now() - 3 * 86400_000);
  const start = new Date(end.getTime() - 6 * 86400_000);
  const res = await fetch(
    `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        startDate: isoDate(start),
        endDate: isoDate(end),
        dimensions: ["query"],
        rowLimit: 1000,
      }),
    }
  );
  if (!res.ok) throw new Error(`Search Console query failed: ${res.status} ${(await res.text()).slice(0, 200)}`);
  const json = await res.json();
  const rows = (json.rows ?? []) as { keys: string[]; clicks: number; impressions: number; position: number }[];

  const byQuery = new Map(rows.map((r) => [r.keys[0].toLowerCase(), r]));
  const out: KeywordPosition[] = trackedKeywords.map((k) => {
    const r = byQuery.get(k.toLowerCase());
    return {
      keyword: k,
      source: "gsc",
      position: r ? Math.round(r.position * 10) / 10 : null,
      clicks: r ? r.clicks : 0,
      impressions: r ? r.impressions : 0,
      inMapPack: null,
      url: null,
    };
  });
  const tracked = new Set(trackedKeywords.map((k) => k.toLowerCase()));
  rows
    .filter((r) => !tracked.has(r.keys[0].toLowerCase()))
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, topN)
    .forEach((r) =>
      out.push({
        keyword: r.keys[0],
        source: "gsc",
        position: Math.round(r.position * 10) / 10,
        clicks: r.clicks,
        impressions: r.impressions,
        inMapPack: null,
        url: null,
      })
    );
  return out;
}

// ---------- Serper (live Google results) ----------

export function serperConfigured(): boolean {
  return Boolean(process.env.SERPER_API_KEY);
}

export function findInSerp(
  json: { organic?: { link?: string; position?: number }[]; places?: { title?: string; website?: string }[] },
  domain = BRAND_DOMAIN,
  brandNames = BRAND_NAMES
): { position: number | null; url: string | null; inMapPack: boolean } {
  const d = domain.toLowerCase();
  const hit = (json.organic ?? []).find((o) => (o.link ?? "").toLowerCase().includes(d));
  const names = brandNames.map((n) => n.toLowerCase());
  const inMapPack = (json.places ?? []).some(
    (p) =>
      names.some((n) => (p.title ?? "").toLowerCase().includes(n)) ||
      (p.website ?? "").toLowerCase().includes(d)
  );
  return { position: hit?.position ?? null, url: hit?.link ?? null, inMapPack };
}

export async function fetchSerper(keywords: string[]): Promise<KeywordPosition[]> {
  const out: KeywordPosition[] = [];
  for (const keyword of keywords) {
    const res = await fetch("https://google.serper.dev/search", {
      method: "POST",
      headers: { "X-API-KEY": process.env.SERPER_API_KEY as string, "Content-Type": "application/json" },
      body: JSON.stringify({
        q: keyword,
        gl: "us",
        hl: "en",
        location: "San Jose, California, United States",
        num: 30,
      }),
    });
    if (!res.ok) throw new Error(`Serper ${res.status} for "${keyword}"`);
    const found = findInSerp(await res.json());
    out.push({ keyword, source: "serper", clicks: null, impressions: null, ...found });
  }
  return out;
}
