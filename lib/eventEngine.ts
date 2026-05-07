import { almanacData, dayOfYear, getWeekday } from "@/lib/calendarEngine";
import { getMoonPhasesForDate } from "@/lib/moonEngine";
import type { AlmanacEvent, EventRecurrence } from "@/types/almanac";

const WAXING_VISIBLE_PHASES = new Set(["Waxing Crescent", "First Quarter", "Waxing Gibbous"]);

function isDateInRange(monthIndex: number, day: number, recurrence: Extract<EventRecurrence, { kind: "date-range" }>): boolean {
  const current = dayOfYear(monthIndex, day);
  const start = dayOfYear(recurrence.start.monthIndex, recurrence.start.day);
  const end = dayOfYear(recurrence.end.monthIndex, recurrence.end.day);
  return start <= end ? current >= start && current <= end : current >= start || current <= end;
}

function isNthWeekdayOfMonth(year: number, monthIndex: number, day: number, weekday: string, ordinal: number): boolean {
  const month = almanacData.calendar.months[monthIndex];
  if (!month || day < 1 || day > month.days || ordinal < 1) return false;

  let matchCount = 0;
  for (let candidateDay = 1; candidateDay <= day; candidateDay += 1) {
    const epoch = year * almanacData.calendar.yearLengthDays + dayOfYear(monthIndex, candidateDay) - 1;
    if (getWeekday(epoch) === weekday) {
      matchCount += 1;
    }
  }
  return matchCount === ordinal;
}

function firstAllWaxingVisibleDay(year: number, monthIndex: number): number | null {
  const month = almanacData.calendar.months[monthIndex];
  if (!month) return null;

  for (let day = 1; day <= month.days; day += 1) {
    const epoch = year * almanacData.calendar.yearLengthDays + dayOfYear(monthIndex, day) - 1;
    const moonPhases = getMoonPhasesForDate(epoch, almanacData.moons);
    const allWaxingVisible = moonPhases.every((phase) => WAXING_VISIBLE_PHASES.has(phase.phaseName));
    if (allWaxingVisible) return day;
  }

  return null;
}

function dateMatches(event: AlmanacEvent, monthIndex: number, day: number, year: number): boolean {
  if (event.status !== "canon") return false;

  switch (event.recurrence.kind) {
    case "fixed-date":
    case "fixed":
      return event.recurrence.monthIndex === monthIndex && event.recurrence.day === day;
    case "date-specific":
      return event.recurrence.year === year && event.recurrence.monthIndex === monthIndex && event.recurrence.day === day;
    case "date-range":
      return isDateInRange(monthIndex, day, event.recurrence);
    case "week-based":
      return event.recurrence.monthIndex === monthIndex && isNthWeekdayOfMonth(year, monthIndex, day, event.recurrence.weekday, event.recurrence.ordinal);
    case "moon-based": {
      if (event.recurrence.monthIndex !== monthIndex || event.recurrence.rule !== "first-all-waxing-visible") return false;
      const firstEligibleDay = firstAllWaxingVisibleDay(year, monthIndex);
      return firstEligibleDay !== null && day === firstEligibleDay;
    }
    default:
      return false;
  }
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

export function getUpcomingCanonEvents(limit = 12, date = almanacData.currentDate, gmEnabled = false): AlmanacEvent[] {
  const results: AlmanacEvent[] = [];
  const yearLength = almanacData.calendar.yearLengthDays;

  for (let offset = 0; offset < yearLength && results.length < limit; offset += 1) {
    const absoluteEpoch = date.epoch + offset;
    const derivedYear = Math.floor(absoluteEpoch / yearLength);
    const dayInYear = ((absoluteEpoch % yearLength) + yearLength) % yearLength;

    let remainder = dayInYear;
    let monthIndex = 0;
    while (monthIndex < almanacData.calendar.months.length) {
      const days = almanacData.calendar.months[monthIndex].days;
      if (remainder < days) break;
      remainder -= days;
      monthIndex += 1;
    }
    const day = remainder + 1;

    const dayEvents = getFixedEvents(monthIndex, day, derivedYear, gmEnabled);
    for (const event of dayEvents) {
      if (!results.some((existing) => existing.id === event.id)) results.push(event);
      if (results.length >= limit) break;
    }
  }

  return results;
}
