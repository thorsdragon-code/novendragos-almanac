import { almanacData } from "@/lib/calendarEngine";
import type { AlmanacEvent, EventRecurrence } from "@/types/almanac";

function isCalculableRecurrence(recurrence: EventRecurrence): recurrence is Extract<EventRecurrence, { kind: "fixed-date" | "date-specific" }> {
  return recurrence.kind === "fixed-date" || recurrence.kind === "date-specific";
}

function dateMatches(event: AlmanacEvent, monthIndex: number, day: number, year: number): boolean {
  if (event.status === "pending-canon" || !isCalculableRecurrence(event.recurrence)) return false;
  if (event.recurrence.kind === "fixed-date") return event.recurrence.monthIndex === monthIndex && event.recurrence.day === day;
  return event.recurrence.year === year && event.recurrence.monthIndex === monthIndex && event.recurrence.day === day;
}

function isVisible(event: AlmanacEvent, gmEnabled: boolean): boolean {
  if (event.gmEvent && !gmEnabled) return false;
  if (event.visibility === "conditional") return gmEnabled || Boolean(event.triggered);
  if (event.visibility === "private" || event.visibility === "rumor") return gmEnabled;
  return true;
}

export function getFixedEvents(monthIndex: number, day: number, year: number, gmEnabled: boolean): AlmanacEvent[] {
  return almanacData.events.filter((event) => dateMatches(event, monthIndex, day, year) && isVisible(event, gmEnabled));
}

export function getUpcomingCanonEvents(limit = 12): AlmanacEvent[] {
  return almanacData.events
    .filter((event) => event.status === "canon" && isCalculableRecurrence(event.recurrence))
    .slice(0, limit);
}
