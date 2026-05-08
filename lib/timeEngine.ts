import { advanceOneDay } from "@/lib/calendarEngine";
import type { AlmanacDate } from "@/types/almanac";

export function formatTime(date: AlmanacDate): string {
  return `${String(date.hour).padStart(2, "0")}:${String(date.minute).padStart(2, "0")}`;
}

export function getTimeOfDayLabel(date: AlmanacDate): string {
  const { hour } = date;
  if (hour <= 3) return "Deep Night";
  if (hour <= 5) return "Before Dawn";
  if (hour <= 10) return "Morning Bell";
  if (hour <= 13) return "High Mark";
  if (hour <= 16) return "Afternoon Watch";
  if (hour <= 18) return "Dusk Bell";
  if (hour <= 21) return "First Watch";
  return "Late Watch";
}

export function setTime(date: AlmanacDate, hour: number, minute: number): AlmanacDate {
  if (!Number.isInteger(hour) || !Number.isInteger(minute)) return date;
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return date;
  return { ...date, hour, minute };
}

export function advanceTime(date: AlmanacDate, minutesToAdd: number): AlmanacDate {
  if (!Number.isInteger(minutesToAdd) || minutesToAdd < 0) return date;
  const totalMinutes = date.hour * 60 + date.minute + minutesToAdd;
  const daysToAdvance = Math.floor(totalMinutes / (24 * 60));
  const remainder = totalMinutes % (24 * 60);

  let next = { ...date };
  for (let i = 0; i < daysToAdvance; i += 1) {
    next = advanceOneDay(next);
  }

  return {
    ...next,
    hour: Math.floor(remainder / 60),
    minute: remainder % 60
  };
}
