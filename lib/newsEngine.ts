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

type PhaseKey = "active" | "buildup-3" | "buildup-2" | "buildup-1" | "winddown-1" | "winddown-2" | "winddown-3";

type Pattern = { headline: string; body: string };
type Template = {
  subject: string;
  patterns: Pattern[];
  sources: readonly string[];
  locations?: readonly string[];
  severities?: readonly NewsSeverity[];
};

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

const LOCATION_FLAVOR = ["Meridex", "Lower Gatehouse", "Vaerocasian Bazaar", "Shadowmere Depths", "Sanctum Divinum", "Aurumalia", "bridge markets", "river stairs", "harbor lifts", "relay pylons"] as const;

const CATEGORY_BANKS: Record<Exclude<NewsCategory, "Weather and Tide" | "Adventure Hook" | "GM Intelligence">, Template[]> = {
  "Civic Notice": [
    { subject: "permit-filings", patterns: mk("Permit clerks open early filing windows", "Registry desks report steadier queues after first bell."), sources: ["Gate Clerks", "Civic Registry Desk", "Licensed Witnesses"] },
    { subject: "witness-ledgers", patterns: mk("Witness ledgers enter routine cross-check", "Court copyists advise claimants to keep seal slips at hand."), sources: ["Temple Courts", "Licensed Witnesses", "Civic Registry Desk"] },
    { subject: "public-hearings", patterns: mk("Public hearing schedules posted for ward review", "Notices indicate short sessions to clear standing petitions."), sources: ["Civic Registry Desk", "Gate Clerks", "Wardenship Office"] },
    { subject: "harbor-queue", patterns: mk("Harbor entry queues move under revised token order", "Clerks request cargo manifests before second watch."), sources: ["Harbor Tally Office", "Gate Clerks", "River Brokers"] },
    { subject: "bridge-notices", patterns: mk("Bridge notice boards receive amended crossing hours", "Officials cite steady foot traffic through market lanes."), sources: ["Bridge Ward Clerks", "Gate Clerks", "Brotherhood of Protectors"] },
    { subject: "registry-hours", patterns: mk("Registry counters extend one additional petition watch", "The extension is intended to clear ordinary clerical backlog."), sources: ["Civic Registry Desk", "Temple Courts", "Licensed Witnesses"] },
    { subject: "token-reconciliation", patterns: mk("Token reconciliation enters quarterly review", "Licensed witnesses report no disruption to common filings."), sources: ["Licensed Witnesses", "Market Magistrates", "Civic Registry Desk"] },
    { subject: "canal-rights", patterns: mk("Canal-right notices are reposted near the stairs", "Copy clerks ask merchants to verify route allotments."), sources: ["River Brokers", "Gate Clerks", "Harbor Tally Office"] }
  ],
  "Market Report": [
    { subject: "cargo-seals", patterns: mk("River brokers report delayed cargo seals under morning fog", "Seal clerks expect normal clearing by midday bell."), sources: ["River Brokers", "Market Magistrates", "Licensed Witnesses"] },
    { subject: "grain-stalls", patterns: mk("Grain factors widen lane spacing at opening bells", "Stewards say the adjustment keeps handcarts flowing."), sources: ["Grain Factors", "Bazaar Stewards", "Market Magistrates"] },
    { subject: "broker-tallies", patterns: mk("Broker tallies show quiet rise in river-side contracts", "Rates remain within ordinary week-range bands."), sources: ["River Brokers", "Market Magistrates", "Bazaar Stewards"] },
    { subject: "stall-permits", patterns: mk("Stall permit renewals clear without carryover", "Clerks note timely filings from licensed sellers."), sources: ["Market Magistrates", "Licensed Witnesses", "Bazaar Stewards"] },
    { subject: "cloth-row", patterns: mk("Cloth-row inspectors complete dawn weight checks", "No compulsory relabeling orders were posted."), sources: ["Bazaar Stewards", "Market Magistrates", "Licensed Witnesses"] },
    { subject: "fish-ledgers", patterns: mk("River stairs fish ledgers reconcile after first unloading", "Factors indicate stable handoff pacing to cold stores."), sources: ["River Brokers", "Grain Factors", "Harbor Tally Office"] },
    { subject: "contract-witness", patterns: mk("Contract witnesses add short midday desk rotation", "Merchants are advised to pre-mark covenant copies."), sources: ["Licensed Witnesses", "Market Magistrates", "Bazaar Stewards"] },
    { subject: "surplus-lanes", patterns: mk("Surplus lanes reopen near outer bazaar awnings", "Stewards direct wagons to staggered entry posts."), sources: ["Bazaar Stewards", "Grain Factors", "Market Magistrates"] }
  ],
  "Temple Notice": [
    { subject: "petition-courts", patterns: mk("Temple courts add witness clerks ahead of reconciliation petitions", "Priority marks are limited to infirm and long-filed claims."), sources: ["Temple Courts", "Sanctum Divinum Clerks", "Licensed Witnesses"] },
    { subject: "river-shrines", patterns: mk("River shrines begin quiet preparation for offering rites", "Stewards request orderly lines along lower steps."), sources: ["Temple Courts", "Sanctum Divinum Clerks", "River Shrine Wardens"] },
    { subject: "votive-ledgers", patterns: mk("Votive ledgers open for routine inspection", "No extraordinary assessments were posted by the clerks."), sources: ["Sanctum Divinum Clerks", "Temple Courts", "Licensed Witnesses"] },
    { subject: "chapel-rotation", patterns: mk("Chapel rotation boards update for evening devotions", "Attendants ask petitioners to observe posted intervals."), sources: ["Temple Courts", "Sanctum Divinum Clerks", "Brotherhood of Protectors"] },
    { subject: "oath-counters", patterns: mk("Oath counters reopen after maintenance cleaning", "Common filings resume under ordinary seal practice."), sources: ["Temple Courts", "Licensed Witnesses", "Sanctum Divinum Clerks"] },
    { subject: "rite-permits", patterns: mk("Rite permit slips now require dual stamp verification", "Temple clerks describe the change as seasonal housekeeping."), sources: ["Temple Courts", "Sanctum Divinum Clerks", "Gate Clerks"] },
    { subject: "alms-register", patterns: mk("Alms register clerks publish revised collection windows", "Ward lists are posted before dusk for review."), sources: ["Sanctum Divinum Clerks", "Temple Courts", "Civic Registry Desk"] },
    { subject: "procession-lanes", patterns: mk("Procession lanes marked with temporary rope guides", "Brotherhood marshals report smooth foot movement."), sources: ["Temple Courts", "Brotherhood of Protectors", "Sanctum Divinum Clerks"] }
  ],
  "Travel Advisory": [
    { subject: "bridge-lanes", patterns: mk("Bridge lanes are staggered to ease cart congestion", "Gatehouse clerks advise early manifest checks."), sources: ["Lower Gatehouse Clerks", "Gate Clerks", "Bridge Ward Clerks"] },
    { subject: "harbor-lifts", patterns: mk("Harbor lifts enter timed loading sequence", "Supervisors ask heavy crews to present tokens before line call."), sources: ["Harbor Lift Ward", "Skyship Registry", "Gate Clerks"] },
    { subject: "relay-pylons", patterns: mk("Relay pylons post maintenance flags along courier route", "Dispatch riders are rerouted through secondary spurs."), sources: ["Relay Office", "Skyship Registry", "Lower Gatehouse Clerks"] },
    { subject: "river-stairs", patterns: mk("River stairs receive additional rope rails", "Travel clerks note safer descent during wet stone hours."), sources: ["River Brokers", "Lower Gatehouse Clerks", "Wardenship Office"] },
    { subject: "fog-guides", patterns: mk("Fog guides are assigned at the dawn crossings", "Merchants are urged to group carts by permit color."), sources: ["Bridge Ward Clerks", "Lower Gatehouse Clerks", "Brotherhood of Protectors"] },
    { subject: "cargo-waits", patterns: mk("Cargo wait clocks are shifted one bell earlier", "Officials cite favorable unloading windows."), sources: ["Gate Clerks", "Harbor Tally Office", "Skyship Registry"] },
    { subject: "outer-road", patterns: mk("Outer-road markers are repainted near approach arches", "Survey crews expect no long closures."), sources: ["Wardenship Office", "Lower Gatehouse Clerks", "Relay Office"] },
    { subject: "ferry-slips", patterns: mk("Ferry slips adopt alternating departure marks", "River desks expect shorter queue spillover."), sources: ["River Brokers", "Gate Clerks", "Harbor Tally Office"] }
  ],
  "Brotherhood Notice": [
    { subject: "crowd-lines", patterns: mk("Brotherhood patrols extend bridge-market lines before public rites", "Marshals request traders keep central lanes clear."), sources: ["Brotherhood of Protectors", "Bridge Ward Clerks", "Market Magistrates"] },
    { subject: "dawn-watches", patterns: mk("Dawn watch rotations are posted for mixed wards", "Patrol captains report routine staffing levels."), sources: ["Brotherhood of Protectors", "Lower Gatehouse Clerks", "Wardenship Office"] },
    { subject: "escort-routes", patterns: mk("Escort routes are revised around petition courts", "Queue stewards cite smoother turn-taking."), sources: ["Brotherhood of Protectors", "Temple Courts", "Gate Clerks"] },
    { subject: "night-lanterns", patterns: mk("Night lantern stations receive fresh oil allotments", "No extra curfew instructions accompany the notice."), sources: ["Brotherhood of Protectors", "Wardenship Office", "Lower Gatehouse Clerks"] },
    { subject: "harbor-patrol", patterns: mk("Harbor patrol pairs are reassigned by watch", "Dock clerks report orderly vessel entry."), sources: ["Brotherhood of Protectors", "Harbor Tally Office", "River Brokers"] },
    { subject: "court-lines", patterns: mk("Court approach lines are separated for petition and witness traffic", "Marshals expect reduced crossing delay near noon."), sources: ["Brotherhood of Protectors", "Temple Courts", "Licensed Witnesses"] },
    { subject: "gate-couriers", patterns: mk("Courier escorts are added at the lower gate approaches", "Patrol officers mention heavier ledger transfer volume."), sources: ["Brotherhood of Protectors", "Lower Gatehouse Clerks", "Relay Office"] },
    { subject: "signal-bells", patterns: mk("Signal bells shift to revised quarter-watch sequence", "The change aligns with standard training cadence."), sources: ["Brotherhood of Protectors", "Wardenship Office", "Bridge Ward Clerks"] }
  ],
  "Wardenship Notice": [
    { subject: "conduit-balancing", patterns: mk("Regulator crews log conduit balances across Meridex works", "Inspection clerks report stable dragocite flow."), sources: ["Wardenship Office", "Meridex Works Desk", "Regulator Inspection Crews"] },
    { subject: "gate-inspection", patterns: mk("Lower gatehouse conduits pass routine stability checks", "No closure directives were issued after inspection rounds."), sources: ["Lower Gatehouse Clerks", "Wardenship Office", "Regulator Inspection Crews"] },
    { subject: "pylon-audit", patterns: mk("Relay pylon anchors enter scheduled stress audit", "Survey teams expect completion before dusk."), sources: ["Meridex Works Desk", "Regulator Inspection Crews", "Wardenship Office"] },
    { subject: "lift-cabling", patterns: mk("Harbor lift cabling receives preventative retensioning", "Works notices predict only brief loading pauses."), sources: ["Wardenship Office", "Meridex Works Desk", "Lower Gatehouse Clerks"] },
    { subject: "drainage-gates", patterns: mk("Drainage gates at river stairs are cleared before high pull", "Crews request carts avoid marked service lanes."), sources: ["Regulator Inspection Crews", "Wardenship Office", "River Brokers"] },
    { subject: "stone-arches", patterns: mk("Approach-arch stonework enters incremental patch cycle", "Traffic remains open under watchful crossing limits."), sources: ["Meridex Works Desk", "Wardenship Office", "Lower Gatehouse Clerks"] },
    { subject: "signal-relays", patterns: mk("Signal relay housings are resealed against night damp", "The ward desk reports no outage advisories."), sources: ["Regulator Inspection Crews", "Meridex Works Desk", "Wardenship Office"] },
    { subject: "inspection-queue", patterns: mk("Inspection crews publish updated permit-check queue", "Merchants are advised to group manifests by district."), sources: ["Wardenship Office", "Lower Gatehouse Clerks", "Meridex Works Desk"] }
  ],
  Rumor: [
    { subject: "sealed-crates", patterns: mk("Bridge-market talk claims sealed crates moved before dawn", "No public docket presently confirms the transfer claim."), sources: ["Anonymous Lower-City Report", "Bridge-Market Talk", "Unsealed Witness Claim", "Shadowmere Whisper"] },
    { subject: "missing-ledger", patterns: mk("Unsealed witness claim mentions a misplaced tally ledger", "Clerks decline to comment on unfiled records."), sources: ["Unsealed Witness Claim", "Anonymous Lower-City Report", "Bridge-Market Talk"] },
    { subject: "night-barge", patterns: mk("Lower-city whisper notes an unlit barge at late watch", "Harbor desks list no breach notice as of first bell."), sources: ["Shadowmere Whisper", "Anonymous Lower-City Report", "Bridge-Market Talk"] },
    { subject: "quiet-handoff", patterns: mk("Market-side rumor speaks of a discreet token handoff", "Witness counters report no matching seal entry."), sources: ["Bridge-Market Talk", "Unsealed Witness Claim", "Anonymous Lower-City Report"] },
    { subject: "unused-pass", patterns: mk("Whispered reports mention an unused gate pass in circulation", "Gate clerks state all active passes remain accounted."), sources: ["Shadowmere Whisper", "Bridge-Market Talk", "Unsealed Witness Claim"] },
    { subject: "shadow-draft", patterns: mk("Lower-city report suggests coded drafts in ordinary cargo slips", "No magistrate note verifies the allegation."), sources: ["Anonymous Lower-City Report", "Shadowmere Whisper", "Unsealed Witness Claim"] },
    { subject: "river-marker", patterns: mk("Bridge-market talk points to altered chalk marks on river stairs", "Officials have not posted a corresponding warning."), sources: ["Bridge-Market Talk", "Anonymous Lower-City Report", "Shadowmere Whisper"] },
    { subject: "courier-delay", patterns: mk("Rumor links a courier delay to unannounced checkpoint reviews", "Relay clerks list weather congestion as probable cause."), sources: ["Unsealed Witness Claim", "Bridge-Market Talk", "Anonymous Lower-City Report"] }
  ]
};

const PHASE_PATTERNS: Record<PhaseKey | "generic", Pattern[]> = {
  "buildup-3": mk("Permit clerks open early filings ahead of {event}", "Preparatory notices indicate low-intensity civic staging."),
  "buildup-2": mk("Rite stewards post revised queue ropes before {event}", "Market and temple desks coordinate token flow rehearsals."),
  "buildup-1": mk("Temple courts report heavier petition traffic before {event}", "Supplemental witness desks remain open through second watch."),
  active: mk("River shrines receive first offerings before market bell for {event}", "Public lanes remain open while clerks monitor petition and stall movement."),
  "winddown-1": mk("Shrine clerks reconcile offering ledgers after {event}", "Temporary staffing shifts continue while backlogs settle."),
  "winddown-2": mk("Market magistrates clear temporary stalls after {event}", "Permit ledgers return to ordinary rotation by evening."),
  "winddown-3": mk("Final reconciliation tallies close for {event}", "Most advisory boards are expected to revert by tomorrow."),
  generic: mk("{event} enters civic watch rotation", "Clerks issue regular advisories tied to the current phase." )
};

function mk(headline: string, body: string): Pattern[] { return [{ headline, body }]; }
function hashString(value: string): number { let h = 2166136261; for (let i = 0; i < value.length; i += 1) { h ^= value.charCodeAt(i); h = Math.imul(h, 16777619);} return h >>> 0; }
function pick<T>(seed: number, list: readonly T[]): T { return list[Math.abs(seed) % list.length]; }
function phaseRank(phase: string): number { if (phase === "active") return 4; if (phase.endsWith("-1")) return 3; if (phase.endsWith("-2")) return 2; if (phase.endsWith("-3")) return 1; return 0; }

function makeItem(input: Input, seed: number, category: keyof typeof CATEGORY_BANKS, subjectBan: Set<string>, scope: string): NewsItem {
  const bank = CATEGORY_BANKS[category];
  const usable = bank.filter((b) => !subjectBan.has(b.subject));
  const chosen = pick(seed + hashString(scope), usable.length > 0 ? usable : bank);
  subjectBan.add(chosen.subject);
  const patt = pick(seed + 7, chosen.patterns);
  const place = chosen.locations ? pick(seed + 13, chosen.locations) : pick(seed + 13, LOCATION_FLAVOR);
  return {
    id: `${category}-${chosen.subject}`,
    headline: patt.headline.replace("{location}", place),
    body: `${patt.body.replace("{location}", place)} ${place !== "bridge markets" ? `Notice board reference: ${place}.` : ""}`.trim(),
    category,
    source: pick(seed + 17, chosen.sources),
    visibility: category === "Rumor" ? "rumor" : "public",
    severity: pick(seed + 19, chosen.severities ?? ["low", "moderate"]),
    tags: [category.toLowerCase(), chosen.subject, input.region.id]
  };
}

function makeEventImpactItem(input: Input, seed: number): NewsItem | null {
  if (input.eventImpacts.phase === "none" || !input.eventImpacts.eventName) return null;
  const phase = input.eventImpacts.phase as PhaseKey;
  const patt = pick(seed + 113, PHASE_PATTERNS[phase] ?? PHASE_PATTERNS.generic);
  return {
    id: `event-impact-${phase}`,
    headline: patt.headline.replace("{event}", input.eventImpacts.eventName),
    body: `${patt.body.replace("{event}", input.eventImpacts.eventName)} ${input.eventImpacts.combinedAdvisory}`,
    category: input.eventImpacts.tags.includes("temple") ? "Temple Notice" : "Civic Notice",
    source: pick(seed + 127, ["Temple Courts", "Market Magistrates", "Wardenship Office", "Brotherhood of Protectors"] as const),
    visibility: "conditional",
    severity: phase === "active" || input.eventImpacts.intensity === "full" ? "high" : "moderate",
    tags: ["event", phase, ...input.eventImpacts.tags]
  };
}

function makeWeatherItem(input: Input, seed: number): NewsItem {
  const tid = input.weather.tidalIntensity ?? "low";
  const stellar = input.weather.stellarEffect ?? "none";
  const severe = tid === "strong" || tid === "exceptional" || input.weather.condition === "Stormfront";
  const headlines = ["River brokers post tide watch bulletins", "Harbor and bridge clerks issue routine weather watch", "Travel desks flag visibility notes across crossings", "Gateward boards publish tide-and-wind advisories", "Floodgate crews revise timing under current pull", "River stairs caretakers mark wet-stone cautions", "Harbor lifts shift loads to match tidal cadence", "Skyward route clerks note crosswind adjustments"] as const;
  return { id: "weather", headline: pick(seed + 211, headlines), body: `Conditions: ${input.weather.condition}; tide ${tid}; stellar effect ${stellar}; visibility ${input.weather.visibility.toLowerCase()}. ${input.weather.dailyVariationNote}`, category: "Weather and Tide", source: pick(seed + 223, ["River Brokers", "Gate Clerks", "Skyship Registry", "Harbor Tally Office"] as const), visibility: "public", severity: severe ? "high" : "low", tags: ["weather", tid, stellar] };
}

function makeGmItem(input: Input, seed: number, idx: number, category: "Adventure Hook" | "GM Intelligence"): NewsItem {
  const hooks = [
    "Unclaimed witness token points to a missing conduit ledger",
    "A courier offers discreet pay for a sealed manifest retrieval",
    "Night patrol gap near relay pylons aligns with a covert handoff window",
    "Temple copyist requests protection while transporting disputed oaths",
    "Harbor tally clerk seeks deniable audit of duplicate cargo marks",
    "Shadow ledger fragment references an unlisted bridge-market contact",
    "Lower gate keeper quietly reports forged maintenance authorization",
    "River broker asks for escort on a debt settlement barge",
    "Rumored signal pattern suggests planned diversion at second watch",
    "A licensed witness wants proof before a tribunal seal closes"
  ] as const;
  const intel = [
    "Intercept records indicate synchronized permit filings masking asset movement",
    "Ward traffic map reveals deliberate congestion near Meridex service lanes",
    "Anonymous court copy implies witness intimidation by contract middlemen",
    "Relay logs show two unexplained dispatch cancellations",
    "Barge manifests include overwritten district signatures",
    "Inspection rosters contain a duplicated regulator badge number",
    "Temple queue markers were shifted before dawn by unknown hands",
    "Bridge toll ledgers reveal selective fee waivers on one route",
    "Harbor lift cadence was altered without corresponding ward order",
    "Shadowmere intermediaries appear to test response times"
  ] as const;
  const lib = category === "Adventure Hook" ? hooks : intel;
  return { id: `gm-${category}-${idx}`, headline: pick(seed + idx * 17, lib), body: "GM brief: corroborate with local clerks, then decide whether to expose, suppress, or leverage the discrepancy.", category, source: "Drakarchate Intercept, GM only", visibility: "gm", severity: "moderate", tags: ["gm", category.toLowerCase()] };
}

export function generateDailyNews(input: Input): NewsItem[] {
  const seed = hashString([input.date.epoch, input.region.id, input.weather.condition, input.weather.tidalIntensity ?? "low", input.weather.stellarEffect ?? "none", input.gmEnabled ? "gm" : "public", [...input.events.map((e) => e.id), ...input.triggeredEventIds].sort().join("|")].join("::"));
  const target = Math.max(3, Math.min(input.itemTarget ?? 5, 8));
  const subjectBan = new Set<string>();
  const items: NewsItem[] = [];

  const eventItem = makeEventImpactItem(input, seed);
  const weatherOrTravel = (seed + input.date.epoch) % 2 === 0 ? makeWeatherItem(input, seed) : makeItem(input, seed, "Travel Advisory", subjectBan, "travel");
  const civicOrMarket = (seed + hashString(input.region.id)) % 2 === 0 ? makeItem(input, seed, "Market Report", subjectBan, "market") : makeItem(input, seed, "Civic Notice", subjectBan, "civic");
  const orderItem = pick(seed + 401, [makeItem(input, seed, "Wardenship Notice", subjectBan, "ward"), makeItem(input, seed, "Brotherhood Notice", subjectBan, "brotherhood"), makeItem(input, seed, "Temple Notice", subjectBan, "temple")]);
  const rumor = makeItem(input, seed, "Rumor", subjectBan, "rumor");

  if (target <= 3) {
    if (eventItem) items.push(eventItem);
    items.push(makeWeatherItem(input, seed), pick(seed + 509, [civicOrMarket, makeItem(input, seed, "Travel Advisory", subjectBan, "brief-travel")]));
  } else {
    items.push(weatherOrTravel, civicOrMarket, orderItem);
    if (eventItem) items.push(eventItem);
    items.push(rumor);
    while (items.length < target) {
      const extraCategory = pick(seed + items.length * 43, ["Civic Notice", "Market Report", "Travel Advisory", "Temple Notice", "Wardenship Notice", "Brotherhood Notice"] as const);
      items.push(makeItem(input, seed + items.length * 31, extraCategory, subjectBan, `extra-${items.length}`));
    }
  }

  if (input.gmEnabled) {
    items.push(makeGmItem(input, seed, 0, "GM Intelligence"), makeGmItem(input, seed, 1, "Adventure Hook"));
    if (target >= 8) items.push(makeGmItem(input, seed, 2, pick(seed + 801, ["GM Intelligence", "Adventure Hook"])));
  }

  const filtered = items.filter((it) => input.gmEnabled || it.visibility !== "gm");
  const uniqueByHeadline = new Map<string, NewsItem>();
  for (const item of filtered) {
    if (!uniqueByHeadline.has(item.headline)) uniqueByHeadline.set(item.headline, item);
  }
  return [...uniqueByHeadline.values()].slice(0, target);
}
