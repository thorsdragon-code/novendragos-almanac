import { getMonthName, getWeekday } from "@/lib/calendarEngine";
import { formatTime, getTimeOfDayLabel } from "@/lib/timeEngine";
import { getMoonPhasesForDate } from "@/lib/moonEngine";
import { generateSessionBrief, type SessionBriefMode } from "@/lib/sessionBriefEngine";
import type { NewsItem } from "@/lib/newsEngine";
import type { AlmanacDate, AlmanacEvent, Moon, Region, WeatherResult } from "@/types/almanac";

type ExportMode = "public" | "gm";

type UpcomingEventRecord = { date: AlmanacDate; event: AlmanacEvent };

type ExportInput = {
  date: AlmanacDate;
  region: Region;
  moons: Moon[];
  weather: WeatherResult;
  events: AlmanacEvent[];
  almanacEntry: { title: string; entry: string };
  sessionBriefMode: SessionBriefMode;
  newsItems: NewsItem[];
  upcomingEvents: UpcomingEventRecord[];
  gmEnabled: boolean;
  mode: ExportMode;
};

const visibleNews = (items: NewsItem[], mode: ExportMode, gmEnabled: boolean) =>
  items.filter((item) => {
    if (item.visibility === "gm") return mode === "gm" && gmEnabled;
    if (item.visibility === "conditional") return mode === "gm" && gmEnabled;
    return true;
  });

export function formatCivicDispatchMarkdown(input: Pick<ExportInput, "almanacEntry" | "date">): string {
  return `Time: ${formatTime(input.date)} (${getTimeOfDayLabel(input.date)})\n\n${input.almanacEntry.entry.trim()}`;
}

export function formatSessionBriefMarkdown(input: ExportInput): string {
  const brief = generateSessionBrief({
    date: input.date,
    region: input.region,
    moons: input.moons,
    weather: input.weather,
    events: input.events,
    almanacEntry: input.almanacEntry,
    gmEnabled: input.mode === "gm" && input.gmEnabled,
    mode: input.sessionBriefMode
  });

  return (input.sessionBriefMode === "full" ? brief.fullText : brief.compactText).trim();
}

export function formatNewsRegisterMarkdown(input: Pick<ExportInput, "newsItems" | "mode" | "gmEnabled">): string {
  return visibleNews(input.newsItems, input.mode, input.gmEnabled)
    .map((item) => `- [${item.source}] ${item.headline} — ${item.body}`)
    .join("\n")
    .trim();
}

export function formatUpcomingCalendarMarkdown(input: Pick<ExportInput, "upcomingEvents">): string {
  if (input.upcomingEvents.length === 0) return "No public observances entered in this range.";
  return input.upcomingEvents
    .map(({ date, event }) => `- ${getWeekday(date.epoch)}, ${getMonthName(date.monthIndex)} ${date.day}, ${date.year}: ${event.name} — ${event.tableEffects.join(", ")}`)
    .join("\n");
}

export function formatFullDayRecordMarkdown(input: ExportInput): string {
  const monthName = getMonthName(input.date.monthIndex);
  const weekday = getWeekday(input.date.epoch);
  const moons = getMoonPhasesForDate(input.date.epoch, input.moons);
  const sessionBrief = formatSessionBriefMarkdown(input);
  const festivalLines = input.events.length
    ? input.events.map((event) => `- ${event.name}: Effects: ${event.tableEffects.join(", ")}${event.almanacNote ? ` | Note: ${event.almanacNote}` : ""}${input.mode === "gm" && input.gmEnabled && event.gmNote ? ` | GM Note: ${event.gmNote}` : ""}`).join("\n")
    : "- None posted.";

  return [
    `# Novendragos Almanac — ${monthName} ${input.date.day}, ${input.date.year}`,
    "",
    "## Region",
    input.region.name,
    "",
    "## Civic Dispatch",
    formatCivicDispatchMarkdown(input),
    "",
    "## Current Date",
    `${weekday}, ${monthName} ${input.date.day}, ${input.date.year} at ${formatTime(input.date)} (${getTimeOfDayLabel(input.date)})`,
    "",
    "## Moons",
    ...moons.map((moon) => {
      const cycleDays = input.moons.find((sourceMoon) => sourceMoon.name === moon.name)?.cycleDays ?? "?";
      return `- ${moon.name}: ${moon.phaseName}, ${moon.illuminationPercent}% illuminated, ${cycleDays}-day cycle`;
    }),
    "",
    "## Weather",
    `- Condition: ${input.weather.condition}`,
    `- Temperature: ${input.weather.temperatureBand}`,
    `- Wind: ${input.weather.wind}`,
    `- Precipitation: ${input.weather.precipitation}`,
    `- Visibility: ${input.weather.visibility}`,
    `- Tidal Influence: ${input.weather.tidalIntensity ?? "Low"}`,
    `- Stellar Effect: ${input.weather.stellarEffect ?? "Standard atmospheric spectrum"}`,
    `- Daily Note: ${input.weather.dailyVariationNote}`,
    "",
    "## Festival Register",
    festivalLines,
    "",
    "## Civic News Register",
    formatNewsRegisterMarkdown(input) || "- No notices available.",
    "",
    "## Upcoming Civic Calendar",
    formatUpcomingCalendarMarkdown(input),
    "",
    "## Session Brief",
    sessionBrief,
    ...(input.mode === "gm" && !input.gmEnabled ? ["", "_Enable GM Events to include GM-only material._"] : [])
  ].join("\n").trim();
}
