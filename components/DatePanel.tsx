import type { AlmanacDate } from "@/types/almanac";

type Props = {
  date: AlmanacDate;
  monthName: string;
  weekday: string;
  eraName: string;
  dayOfYear: number;
};

export function DatePanel({ date, monthName, weekday, eraName, dayOfYear }: Props) {
  return (
    <section className="panel date-panel">
      <h2>Current Date</h2>
      <p><strong>{weekday}</strong></p>
      <p>Year {date.year}, {monthName} {date.day}</p>
      <p>Day of Year: {dayOfYear} / 368</p>
      <p>Epoch: {date.epoch}</p>
      <p>Era: {eraName}</p>
      <p>Time: {String(date.hour).padStart(2, "0")}:{String(date.minute).padStart(2, "0")}</p>
    </section>
  );
}
