import { getMonthName, getWeekday } from "@/lib/calendarEngine";
import { formatTime, getTimeOfDayLabel } from "@/lib/timeEngine";
import { getMoonPhasesForDate } from "@/lib/moonEngine";
import type { NewsItem } from "@/lib/newsEngine";
import type { AlmanacDate, AlmanacEvent, EventImpactResult, Moon, Region, WeatherResult } from "@/types/almanac";

export type SessionBriefMode = "compact" | "full";

export type SessionBriefSection = {
  label: string;
  text: string;
};

export type GenerateSessionBriefInput = {
  date: AlmanacDate;
  region: Region;
  moons: Moon[];
  weather: WeatherResult;
  events: AlmanacEvent[];
  almanacEntry: { title: string; entry: string };
  gmEnabled: boolean;
  mode: SessionBriefMode;
  eventImpact?: EventImpactResult;
  newsItems?: NewsItem[];
  newsDensity?: "brief" | "standard" | "full";
};

export type SessionBriefResult = {
  title: string;
  compactText: string;
  fullText: string;
  displaySections: SessionBriefSection[];
};

function advisoryLine(input: GenerateSessionBriefInput): string {
  const eventNotes = input.events.map((event) => event.almanacNote).filter(Boolean);
  if (eventNotes.length > 0) return eventNotes[0];
  if (input.weather.dailyVariationNote) return input.weather.dailyVariationNote;
  return input.almanacEntry.entry.split("\n\n")[0] ?? "Routine civic operations remain stable across district watches.";
}

export function generateSessionBrief(input: GenerateSessionBriefInput): SessionBriefResult {
  const weekday = getWeekday(input.date.epoch);
  const monthName = getMonthName(input.date.monthIndex);
  const moonStates = getMoonPhasesForDate(input.date.epoch, input.moons)
    .map((moon) => `${moon.name}: ${moon.phaseName} (${moon.illuminationPercent}%)`)
    .join("; ");

  const dateLine = `${weekday}, ${monthName} ${input.date.day}, ${input.date.year} at ${formatTime(input.date)} (${getTimeOfDayLabel(input.date)})`;
  const regionLine = `${input.region.name} — municipal district record`;
  const skyLine = `Blue-white star conditions continue overhead. Moon states: ${moonStates}.`;
  const weatherLine = `${input.weather.condition}; wind ${input.weather.wind.toLowerCase()}; visibility ${input.weather.visibility.toLowerCase()}; tidal intensity ${input.weather.tidalIntensity ?? "low"}; stellar effect ${input.weather.stellarEffect ?? "Standard atmospheric spectrum"}.`;

  const activeEventLines =
    input.events.length === 0
      ? ["No active observances posted for this date."]
      : input.events.map((event) => `${event.name}: ${event.tableEffects.join(", ")}`);

  const gmNoteLines =
    input.gmEnabled
      ? input.events
          .map((event) => event.gmNote)
          .filter((note): note is string => Boolean(note))
      : [];

  const advisory = input.eventImpact && input.eventImpact.phase !== "none" ? input.eventImpact.combinedAdvisory : advisoryLine(input);

  const compactLines = [
    `Date: ${dateLine}`,
    `Region: ${regionLine}`,
    `Weather: ${weatherLine}`,
    `Moons: ${moonStates}`,
    `Active observances: ${activeEventLines.join(" | ")}`,
    `Civic advisory: ${advisory}`
  ];

  const fullLines = [
    `Date: ${dateLine}`,
    `Region: ${regionLine}`,
    `Sky: ${skyLine}`,
    `Weather summary: ${weatherLine}`,
    `Weather details: Temperature ${input.weather.temperatureBand}; precipitation ${input.weather.precipitation}; civic note ${input.weather.civicNote}; daily note ${input.weather.dailyVariationNote}.`,
    `Active observances: ${activeEventLines.join(" | ")}`,
    `Event almanac notes: ${input.events.map((event) => event.almanacNote).filter(Boolean).join(" | ") || "None."}`,
    `Almanac prose: ${input.almanacEntry.entry.replace(/\n+/g, " ")}`,
    `Civic advisory: ${advisory}`
  ];

  if (input.gmEnabled && gmNoteLines.length > 0) {
    fullLines.push(`GM notes: ${gmNoteLines.join(" | ")}`);
  }

  const displaySections: SessionBriefSection[] = [
    { label: "Date", text: dateLine },
    { label: "Region", text: regionLine },
    { label: "Sky", text: skyLine },
    { label: "Weather", text: weatherLine },
    { label: "Active observances", text: activeEventLines.join("\n") },
    { label: "Civic advisory", text: advisory }
  ];

  if (input.mode === "full") {
    displaySections.push({ label: "Almanac prose", text: input.almanacEntry.entry });
    displaySections.push({ label: "Weather details", text: `Temperature ${input.weather.temperatureBand}. Precipitation ${input.weather.precipitation}. ${input.weather.civicNote} ${input.weather.dailyVariationNote}` });
    const eventNotes = input.events.map((event) => event.almanacNote).filter(Boolean).join(" ");
    if (eventNotes) displaySections.push({ label: "Event notes", text: eventNotes });
    if (input.gmEnabled && gmNoteLines.length > 0) displaySections.push({ label: "GM notes", text: gmNoteLines.join(" ") });
    if (input.newsDensity === "full" && input.newsItems && input.newsItems.length > 0) {
      const hooks = input.newsItems.filter((item) => input.gmEnabled || item.visibility !== "gm").slice(0, 3).map((item) => `• ${item.headline}`).join("\n");
      if (hooks) displaySections.push({ label: "News Hooks", text: hooks });
    }
  }

  return {
    title: `Session Brief — ${monthName} ${input.date.day}, ${input.date.year}`,
    compactText: compactLines.join("\n"),
    fullText: fullLines.join("\n"),
    displaySections
  };
}
