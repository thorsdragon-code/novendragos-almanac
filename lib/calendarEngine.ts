import sourceData from "@/data/novendragos-calendar-data.json";
import type { AlmanacData, AlmanacDate, Era } from "@/types/almanac";

export const almanacData = sourceData as AlmanacData;

export function dayOfYear(monthIndex: number, day: number): number {
  const daysBefore = almanacData.calendar.months
    .slice(0, monthIndex)
    .reduce((sum, month) => sum + month.days, 0);
  return daysBefore + day;
}

export function getMonthName(monthIndex: number): string {
  return almanacData.calendar.months[monthIndex]?.name ?? "Unknown";
}

export function advanceOneDay(date: AlmanacDate): AlmanacDate {
  const month = almanacData.calendar.months[date.monthIndex];
  let year = date.year;
  let monthIndex = date.monthIndex;
  let day = date.day + 1;

  if (day > month.days) {
    day = 1;
    monthIndex += 1;

    if (monthIndex >= almanacData.calendar.months.length) {
      monthIndex = 0;
      year += 1;
    }
  }

  return {
    ...date,
    year,
    monthIndex,
    day,
    epoch: date.epoch + 1
  };
}

export function getWeekday(epoch: number): string {
  const weekdays = almanacData.calendar.weekdays;
  const index = ((epoch % weekdays.length) + weekdays.length) % weekdays.length;
  return weekdays[index];
}

export function getEra(epoch: number): Era {
  const sorted = [...almanacData.eras].sort((a, b) => a.startDate.epoch - b.startDate.epoch);
  let current = sorted[0];
  for (const era of sorted) {
    if (epoch >= era.startDate.epoch) {
      current = era;
    }
  }
  return current;
}
