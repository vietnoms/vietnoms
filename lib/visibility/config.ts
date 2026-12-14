/**
 * What the weekly visibility scan asks and watches for.
 *
 * Edit this file to add or drop prompts, keywords, engines or competitors.
 * Every prompt is asked once per engine per run, so cost scales with
 * prompts × engines (see OWNER-GUIDE.md, "AI visibility tracker").
 */

export interface TrackedPrompt {
  id: string;
  topic: "general" | "dish" | "catering" | "delivery" | "vegan" | "brand";
  prompt: string;
}

/** Questions a real diner or office manager would ask an AI assistant. */
export const TRACKED_PROMPTS: TrackedPrompt[] = [
  { id: "best-viet-sj", topic: "general", prompt: "What are the best Vietnamese restaurants in San Jose, CA?" },
  { id: "viet-downtown-lunch", topic: "general", prompt: "Where should I get Vietnamese food for lunch in downtown San Jose?" },
  { id: "banh-mi-downtown", topic: "dish", prompt: "Best banh mi in downtown San Jose?" },
  { id: "bun-bowl-sj", topic: "dish", prompt: "Where can I get a good Vietnamese vermicelli bun bowl in San Jose?" },
  { id: "wings-sj", topic: "dish", prompt: "Best fish sauce (nuoc mam) chicken wings in San Jose?" },
  { id: "catering-office", topic: "catering", prompt: "Vietnamese catering for an office lunch in San Jose or Silicon Valley, who should I use?" },
  { id: "catering-party", topic: "catering", prompt: "Vietnamese party platters or catering trays in San Jose for 30 people?" },
  { id: "delivery-downtown", topic: "delivery", prompt: "Vietnamese food delivery in downtown San Jose, what are good options?" },
  { id: "vegan-viet", topic: "vegan", prompt: "Vegan Vietnamese food in San Jose?" },
  { id: "vegan-lunch-dtsj", topic: "vegan", prompt: "Filling vegan lunch to go in downtown San Jose?" },
  { id: "ddd-sj", topic: "brand", prompt: "Which San Jose restaurants have been on Diners, Drive-Ins and Dives?" },
  { id: "sofa-market", topic: "brand", prompt: "What food can I get at SoFA Market in San Jose?" },
];

/** Search keywords whose Google position we track. */
export const TRACKED_KEYWORDS: string[] = [
  "vietnamese restaurant san jose",
  "vietnamese food downtown san jose",
  "banh mi downtown san jose",
  "banh mi san jose",
  "bun bowl san jose",
  "vietnamese catering san jose",
  "office catering san jose",
  "vegan vietnamese san jose",
  "sofa market san jose",
  "vietnoms",
];

export interface Engine {
  /** Label shown on the dashboard. */
  label: string;
  /** AI Gateway model id. */
  model: string;
  /**
   * "native": the model searches the web on its own (Perplexity Sonar).
   * "gateway-search": AI Gateway runs a web search and hands the results to
   * the model, which is the closest API match to what ChatGPT, Claude and
   * Gemini do in their own apps.
   */
  search: "native" | "gateway-search";
}

export const ENGINES: Engine[] = [
  { label: "ChatGPT (GPT-5 mini)", model: "openai/gpt-5-mini", search: "gateway-search" },
  { label: "Claude (Haiku 4.5)", model: "anthropic/claude-haiku-4.5", search: "gateway-search" },
  { label: "Gemini (2.5 Flash)", model: "google/gemini-2.5-flash", search: "gateway-search" },
  { label: "Perplexity (Sonar)", model: "perplexity/sonar", search: "native" },
];

/** Names that count as Vietnoms being recommended. Matched case-insensitively. */
export const BRAND_NAMES = ["Vietnoms", "Viet Noms"];
export const BRAND_DOMAIN = "vietnoms.com";

/**
 * Other places we count, so the dashboard shows who wins when Vietnoms
 * doesn't. Names come from supereo's Dec 2026 audit and from search results.
 * Add any name you see on the dashboard's "also named" list.
 */
export const COMPETITORS: string[] = [
  "Banh Mi Oven",
  "Mommy's Banh Mi",
  "Good Karma",
  "Green Lotus",
  "Tofoo Com Chay",
  "Hoa Dang",
  "Dakao",
  "Duc Huong",
  "Lee's Sandwiches",
  "Huong Lan",
  "Pho Ha Noi",
  "Bun Bo Hue An Nam",
  "Com Tam Thanh",
  "Vung Tau",
  "Red Chili",
  "D-D Catering",
  "Saigon Kitchen",
  "Pho Garlic",
  "Phonomenal",
];

export const SYSTEM_PROMPT =
  "You are a helpful assistant answering a local food question for someone in San Jose, California. " +
  "Recommend specific places by name, the way you normally would, and link the sources you used. " +
  "Keep it under 250 words.";
