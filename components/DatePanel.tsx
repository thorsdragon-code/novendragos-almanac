import { formatTime, getTimeOfDayLabel } from "@/lib/timeEngine";
import type { AlmanacDate } from "@/types/almanac";

type Props = {
  date: AlmanacDate;
  monthName: string;
  weekday: string;
  dayOfYear: number;
};

export function DatePanel({ date, monthName, weekday, dayOfYear }: Props) {
  return (
    <section className="panel">
      <h2>Current Date</h2>
      <p><strong>{weekday}</strong></p>
      <p>Year {date.year}, {monthName} {date.day}</p>
      <p>Day of Year: {dayOfYear} / 368</p>
      <p>Time: {formatTime(date)} ({getTimeOfDayLabel(date)})</p>
    </section>
  );
}
