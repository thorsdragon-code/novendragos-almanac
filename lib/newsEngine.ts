import type { AlmanacDate, AlmanacEvent, EventImpactResult, Moon, Region, WeatherResult } from "@/types/almanac";

export type NewsCategory =
  | "Civic Notice"
  | "Market Report"
  | "Temple Notice"
  | "Travel Advisory"
  | "Weather and Tide"
  | "Brotherhood Notice"
  | "Wardenship Notice"
  | "Rumor"
  | "Adventure Hook"
  | "GM Intelligence";

export type NewsVisibility = "public" | "gm" | "conditional" | "rumor";
export type NewsSeverity = "low" | "moderate" | "high";

export type NewsItem = {
  id: string;
  headline: string;
  body: string;
  category: NewsCategory;
  source: string;
  visibility: NewsVisibility;
  severity: NewsSeverity;
  tags: string[];
};

type Input = {
  date: AlmanacDate;
  region: Region;
  moons: Moon[];
  weather: WeatherResult;
  events: AlmanacEvent[];
  eventImpacts: EventImpactResult;
  gmEnabled: boolean;
  triggeredEventIds: string[];
  itemTarget?: number;
};

const PUBLIC_SOURCES = ["Market Magistrates", "Brotherhood of Protectors", "Wardenship Office", "Temple Courts", "River Factors", "Skyship Registry", "Gate Clerks", "Licensed Witnesses", "Anonymous Lower-City Report"] as const;

function hashString(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pick<T>(seed: number, list: readonly T[]): T {
  return list[Math.abs(seed) % list.length];
}

function seedFor(input: Input): number {
  const activeEventIds = [...input.events.map((e) => e.id), ...input.triggeredEventIds].sort().join("|");
  return hashString([input.date.epoch, input.region.id, activeEventIds, input.weather.condition, input.weather.tidalIntensity ?? "low", input.gmEnabled ? "gm" : "public"].join("::"));
}

function eventItem(event: AlmanacEvent, seed: number, gmEnabled: boolean): NewsItem {
  const map: Record<string, { h: string; b: string; c: NewsCategory; s: string; v?: NewsVisibility }> = {
    "feast-of-indarra": { h: "River shrines prepare offering basins ahead of Feast of Indarra", b: "Temple clerks and grain factors posted extended permit windows before blessing rites.", c: "Temple Notice", s: "Temple Courts" },
    "high-sun-mark": { h: "Skyship Registry posts fitting checks before high-glare departures", b: "Crews are ordered to inspect air-dragocite couplings before ascent clearance.", c: "Travel Advisory", s: "Skyship Registry" },
    "abundance-day": { h: "Licensed surplus stalls opened under witness seal", b: "Market magistrates confirmed temporary surplus lanes in the Vaerocasian Bazaar.", c: "Market Report", s: "Market Magistrates" },
    "lifeblood-games": { h: "Brotherhood marks crowd lanes near trial grounds", b: "Public safety lines and entry points are posted for orderly movement through match grounds.", c: "Brotherhood Notice", s: "Brotherhood of Protectors" },
    "the-closing": { h: "Ledger courts extend witness hours for final petition review", b: "Gate clerks report slower queue turnover while unresolved claims enter closing scrutiny.", c: "Civic Notice", s: "Gate Clerks" },
    "platinus-flicker": { h: "Wardenship isolates lower conduits after impossible alignment reading", b: "Brotherhood escorts maintain perimeter while regulator logs are reconciled.", c: "GM Intelligence", s: "Drakarchate Intercept, GM only", v: "gm" }
  };
  const fallback: NewsItem = {
    id: `event-${event.id}`,
    headline: `${event.name} enters civic watch rotation`,
    body: `${event.almanacNote}`,
    category: event.primaryCategory === "Market" ? "Market Report" : "Civic Notice",
    source: pick(seed + 19, PUBLIC_SOURCES),
    visibility: "public",
    severity: "moderate",
    tags: [event.id, "event"]
  };
  const chosen = map[event.id];
  if (!chosen) return fallback;
  const visibility = chosen.v ?? (event.gmEvent ? "gm" : "public");
  if (!gmEnabled && visibility === "gm") return fallback;
  return { id: `event-${event.id}`, headline: chosen.h, body: chosen.b, category: chosen.c, source: chosen.s, visibility, severity: chosen.c === "GM Intelligence" ? "high" : "moderate", tags: [event.id, "event"] };
}

function weatherItem(input: Input, seed: number): NewsItem {
  const tide = input.weather.tidalIntensity ?? "low";
  const severe = tide === "strong" || tide === "exceptional";
  const headline = severe
    ? "Floodgate and harbor crews post pressure notices under lunar tide pull"
    : "Bridge and gate clerks post routine weather cautions";
  return {
    id: "weather-tide",
    headline,
    body: `Conditions: ${input.weather.condition}; tide ${tide}; visibility ${input.weather.visibility.toLowerCase()}. ${input.weather.dailyVariationNote}`,
    category: "Weather and Tide",
    source: pick(seed + 41, ["River Factors", "Gate Clerks", "Skyship Registry"] as const),
    visibility: "public",
    severity: severe ? "high" : "low",
    tags: ["weather", "tide", tide]
  };
}

export function generateDailyNews(input: Input): NewsItem[] {
  const seed = seedFor(input);
  const pool: NewsItem[] = [];

  if (input.events.length > 0) pool.push(eventItem(input.events[0], seed, input.gmEnabled));
  if (input.eventImpacts.phase !== "none" && input.eventImpacts.eventName) {
    pool.push({
      id: "event-phase",
      headline: `${input.eventImpacts.eventName}: ${input.eventImpacts.phase.replace("-", " ")} civic posture`,
      body: input.eventImpacts.combinedAdvisory,
      category: "Civic Notice",
      source: "Wardenship Office",
      visibility: "conditional",
      severity: input.eventImpacts.intensity === "full" || input.eventImpacts.intensity === "high" ? "high" : "moderate",
      tags: [...input.eventImpacts.tags]
    });
  }

  pool.push(weatherItem(input, seed));
  pool.push({ id: "market", headline: "Vaerocasian Bazaar inspectors rotate seal checks at dawn", body: "Licensed witness clerks reported steady compliance through morning bells.", category: "Market Report", source: "Market Magistrates", visibility: "public", severity: "low", tags: ["market", input.region.id] });
  pool.push({ id: "wardenship", headline: "Meridex conduit crews log dragocite regulator balances", body: "Wardenship teams report stable conduit flow and no closure directives in Platinus works.", category: "Wardenship Notice", source: "Wardenship Office", visibility: "public", severity: "low", tags: ["dragocite", "conduit"] });
  pool.push({ id: "travel", headline: "Bridge toll clocks staggered to reduce midday congestion", body: "Gate clerks advise merchants and skyship crews to stage cargo manifests before second bell.", category: "Travel Advisory", source: "Gate Clerks", visibility: "public", severity: "low", tags: ["travel", "bridges"] });
  pool.push({ id: "rumor", headline: "Lower bridge witnesses claim sealed crates moved before dawn bell", body: "Anonymous lower-city talk links the cargo to Shadowmere intermediaries, though no court notice confirms it.", category: "Rumor", source: "Anonymous Lower-City Report", visibility: "rumor", severity: "moderate", tags: ["rumor", "shadowmere"] });

  if (input.gmEnabled) {
    pool.push({ id: "gm-intel", headline: "Intercept notes coordinated watch reshuffle near Aurumalia", body: "Drakarchate intercept suggests a covert handoff timed to moonrise traffic and warden patrol gaps.", category: "GM Intelligence", source: "Drakarchate Intercept, GM only", visibility: "gm", severity: "high", tags: ["gm", "intel"] });
    pool.push({ id: "hook", headline: "Unclaimed witness token tied to a missing conduit ledger", body: "A licensed factor offers discreet pay for retrieval before court seals harden at dusk.", category: "Adventure Hook", source: "Licensed Witnesses", visibility: "gm", severity: "moderate", tags: ["hook", "ledger"] });
  }

  const visiblePool = pool.filter((item) => input.gmEnabled || item.visibility !== "gm");
  const target = Math.max(3, Math.min(input.itemTarget ?? 5, 8));
  const ranked = [...visiblePool].sort((a, b) => hashString(`${seed}:${a.id}`) - hashString(`${seed}:${b.id}`));
  return ranked.slice(0, Math.min(target, 6));
}
