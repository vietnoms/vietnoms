import { describe, it, expect } from "vitest";
import { detect, shareOfVoice } from "@/lib/visibility/detect";
import { extractCitations } from "@/lib/visibility/ai";
import { findInSerp } from "@/lib/visibility/rankings";

const OPTS = {
  brandNames: ["Vietnoms", "Viet Noms"],
  brandDomain: "vietnoms.com",
  competitors: ["Banh Mi Oven", "Mommy's Banh Mi", "Good Karma", "Dakao"],
};

describe("detect", () => {
  it("finds Vietnoms and its spot among the places named", () => {
    const text =
      "1. **Banh Mi Oven** on Story Rd.\n2. **Vietnoms** at SoFA Market, known for wings.\n3. Mommy’s Banh Mi.";
    const d = detect(text, OPTS);
    expect(d.mentioned).toBe(true);
    expect(d.rank).toBe(2);
    expect(d.competitors).toEqual(["Banh Mi Oven", "Mommy's Banh Mi"]);
    expect(d.cited).toBe(false);
  });

  it("is first when named before any competitor", () => {
    expect(detect("Try VIETNOMS downtown, or Dakao.", OPTS).rank).toBe(1);
  });

  it("matches the spaced spelling", () => {
    expect(detect("Viet Noms has a vegan banh mi.", OPTS).mentioned).toBe(true);
  });

  it("does not match inside another word", () => {
    expect(detect("Great vietnomsish vibes", OPTS).mentioned).toBe(false);
  });

  it("reports not mentioned with no rank", () => {
    const d = detect("Good Karma is the go-to vegan spot.", OPTS);
    expect(d).toEqual({ mentioned: false, rank: null, cited: false, competitors: ["Good Karma"] });
  });

  it("counts a citation from the text or the source list", () => {
    expect(detect("See https://www.vietnoms.com/catering", OPTS).cited).toBe(true);
    expect(detect("Vietnoms", OPTS, ["https://vietnoms.com/menu"]).cited).toBe(true);
  });
});

describe("shareOfVoice", () => {
  it("rolls rows up by key", () => {
    const rows = shareOfVoice([
      { key: "A", mentioned: true, cited: true, rank: 1 },
      { key: "A", mentioned: true, cited: false, rank: 3 },
      { key: "A", mentioned: false, cited: false, rank: null },
      { key: "B", mentioned: false, cited: false, rank: null },
    ]);
    expect(rows.find((r) => r.key === "A")).toEqual({ key: "A", total: 3, mentioned: 2, cited: 1, avgRank: 2 });
    expect(rows.find((r) => r.key === "B")?.avgRank).toBeNull();
  });
});

describe("extractCitations", () => {
  it("collects URLs from citations, annotations and the answer text", () => {
    const urls = extractCitations({
      citations: ["https://yelp.com/biz/vietnoms-san-jose"],
      choices: [
        {
          message: {
            content: "Vietnoms (https://www.vietnoms.com/menu).",
            annotations: [{ type: "url_citation", url_citation: { url: "https://sanjose.org/x" } }],
          },
        },
      ],
    });
    expect(urls).toEqual([
      "https://yelp.com/biz/vietnoms-san-jose",
      "https://sanjose.org/x",
      "https://www.vietnoms.com/menu",
    ]);
  });
});

describe("findInSerp", () => {
  it("finds the organic position and map pack", () => {
    const r = findInSerp({
      organic: [
        { link: "https://www.yelp.com/x", position: 1 },
        { link: "https://www.vietnoms.com/", position: 2 },
      ],
      places: [{ title: "Vietnoms" }],
    });
    expect(r).toEqual({ position: 2, url: "https://www.vietnoms.com/", inMapPack: true });
  });

  it("returns null when absent", () => {
    expect(findInSerp({ organic: [], places: [] })).toEqual({ position: null, url: null, inMapPack: false });
  });
});
