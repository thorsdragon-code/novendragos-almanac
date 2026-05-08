import { getMonthName } from "@/lib/calendarEngine";
import { getTimeOfDayLabel } from "@/lib/timeEngine";
import { getMoonPhasesForDate, type MoonPhase } from "@/lib/moonEngine";
import type { AlmanacDate, AlmanacEvent, Moon, Region, WeatherResult } from "@/types/almanac";

type GenerateDailyAlmanacEntryInput = {
  date: AlmanacDate;
  region: Region;
  moons: Moon[];
  weather: WeatherResult;
  events: AlmanacEvent[];
  gmEnabled: boolean;
};

type AlmanacEntryResult = {
  title: string;
  entry: string;
  tags: string[];
};

function normalizeSeed(seed: number): number {
  return ((seed % 2147483647) + 2147483647) % 2147483647;
}

function hashString(text: string): number {
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) hash = (hash * 31 + text.charCodeAt(i)) | 0;
  return Math.abs(hash);
}

function moonPhaseSeed(moonPhases: MoonPhase[]): number {
  return moonPhases.reduce((acc, phase, idx) => {
    const familyScore = phase.phaseFamily === "new" ? 1 : phase.phaseFamily === "waxing" ? 2 : phase.phaseFamily === "full" ? 3 : 4;
    return acc + familyScore * (idx + 3) + Math.round(phase.normalized * 100);
  }, 0);
}

function pick(seed: number, phrases: string[]): string {
  if (phrases.length === 0) return "";
  return phrases[normalizeSeed(seed) % phrases.length];
}

const stellarPhrases = [
  "Blue-white sun at high mark.",
  "Blue-white glare holds over upper stone.",
  "Blue-white spectrum runs hard across civic roofs.",
  "Blue-white light remains steady through first bell."
];

const moonVisibilityPhrases = [
  "{name} {phase}; likely clear after dusk.",
  "{name} {phase}; expected through later watch.",
  "{name} {phase}; visibility intermittent by district haze.",
  "{name} {phase}; stronger profile beyond second bell."
];

const regionPhrases: Record<string, string[]> = {
  platinus: [
    "Platinus regulators report measured dragocite current through the civic grid.",
    "Platinus conduit stewards hold ordinary pressure bands across canal regulators.",
    "Platinus relay pylons maintain stable civic throughput without closure orders."
  ],
  meridex: [
    "Meridex crews report stable conduit load through lower district channels.",
    "Meridex regulator teams note ordinary pressure behavior along quay housings.",
    "Meridex relay stewards confirm even dragocite current at lockside conduits."
  ],
  "shadowmere-depths": [
    "Shadowmere Depths crews maintain low-lamp routing through enclosed conduits.",
    "Shadowmere Depths regulators report controlled bleed-off through lower housings.",
    "Shadowmere Depths relay lines remain stable despite enclosed damp pressure."
  ]
};

const civicInfrastructureNotes = [
  "No civic grid closures posted.",
  "Grounding checks continue at stairwell housings.",
  "Regulator inspections remain on rotating watch.",
  "Minor pressure groan reports logged without escalation."
];

const brotherhoodWardenshipNotes = [
  "Brotherhood patrols remain visible through lower market bridges.",
  "Wardenship crews keep routine watch at floodgate approaches.",
  "Brotherhood and Wardenship presence remains steady at district crossings."
];

const marketWarnings = [
  "Market magistrates flag counterfeit dreamdust compounds in side-lane trade.",
  "Bazaar stewards advise scrutiny on unlabeled conduit salts.",
  "Clerks warn against unsealed dragocite ampoules moving through back stalls."
];

const dragociteGridAdvisories = [
  "Secure exposed housings and keep grounding clamps dry.",
  "Reduce overcurrent risk by spacing relay loads across second watch.",
  "Report conduit chatter early and maintain standard bleed-off intervals.",
  "Keep regulators witnessed during shift handoff."
];

const kendronTravelNotes = [
  "Road-wind rises near Kendron uplands; keep to witnessed routes.",
  "Outer Kendron crossings report slick stone; favor marked switch paths.",
  "Kendron road crews advise lantern checks before ridge transit.",
  "Freight lines toward Kendron hold normal pace with intermittent gust shear."
];

function formatMoonPhrase(template: string, moon: MoonPhase): string {
  return template.replace("{name}", moon.name).replace("{phase}", moon.phaseName.toLowerCase());
}

export function generateDailyAlmanacEntry({ date, region, moons, weather, events, gmEnabled }: GenerateDailyAlmanacEntryInput): AlmanacEntryResult {
  const moonPhases = getMoonPhasesForDate(date.epoch, moons);
  const phaseSeed = moonPhaseSeed(moonPhases);
  const seedBase = normalizeSeed(date.epoch * 7919 + hashString(region.id) * 1543 + phaseSeed * 313);

  const moonRef = moonPhases[normalizeSeed(seedBase + 37) % Math.max(moonPhases.length, 1)] ?? { name: "Vaeros", phaseName: "visible", normalized: 0, illuminationPercent: 0, phaseFamily: "waxing", isWaxing: true, position: 0 };

  const timeOfDay = getTimeOfDayLabel(date).toLowerCase();

  const paragraphOne = [
    pick(seedBase + 11, stellarPhrases),
    formatMoonPhrase(pick(seedBase + 23, moonVisibilityPhrases), moonRef),
    `${region.name} holds ${weather.condition.toLowerCase()} with ${weather.wind.toLowerCase()}.`,
    `Current civic watch: ${timeOfDay}.`
  ].join(" ");

  const paragraphTwoParts = [
    pick(seedBase + 41, regionPhrases[region.id] ?? regionPhrases.platinus),
    weather.tidalPhrase ? `Tidal influence: ${weather.tidalPhrase}` : "",
    pick(seedBase + 53, civicInfrastructureNotes),
    pick(seedBase + 67, brotherhoodWardenshipNotes),
    pick(seedBase + 79, marketWarnings)
  ].filter(Boolean);

  const publicEvents = events.filter((event) => !event.gmEvent && event.visibility === "public");
  const gmEvents = gmEnabled ? events.filter((event) => event.gmEvent) : [];
  const eventNotes: string[] = [];
  if (publicEvents.length > 0) {
    eventNotes.push(`Public notice: ${publicEvents.map((event) => event.name).join(", ")}.`);
    eventNotes.push(...publicEvents.map((event) => event.almanacNote));
  }
  if (gmEvents.length > 0) {
    eventNotes.push(`Restricted ledger: ${gmEvents.map((event) => event.name).join(", ")}.`);
    eventNotes.push(...gmEvents.map((event) => event.gmNote).filter(Boolean) as string[]);
  }

  const paragraphThree = [
    pick(seedBase + 101, kendronTravelNotes),
    pick(seedBase + 113, dragociteGridAdvisories),
    ...eventNotes
  ].join(" ");

  return {
    title: `Civic Dispatch — ${getMonthName(date.monthIndex)} ${date.day}, ${date.year}`,
    entry: `${paragraphOne}\n\n${paragraphTwoParts.join(" ")}\n\n${paragraphThree}`,
    tags: [region.id, weather.condition, weather.tidalIntensity ?? "low", ...publicEvents.map((event) => event.name)]
  };
}
