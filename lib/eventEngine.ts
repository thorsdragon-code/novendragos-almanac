import { almanacData } from "@/lib/calendarEngine";
import type { FixedEvent } from "@/types/almanac";

export function getFixedEvents(monthIndex: number, day: number, year: number, gmEnabled: boolean): FixedEvent[] {
  return almanacData.events.filter((event) => {
    const dateMatch = event.type === "fixed" && event.monthIndex === monthIndex && event.day === day;
    const yearMatch = event.year === undefined || event.year === year;
    const visibilityMatch = event.visibility === "public" || gmEnabled;
    return dateMatch && yearMatch && visibilityMatch;
  });
}
