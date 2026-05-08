import { advanceOneDay, getMonthName, getWeekday } from "@/lib/calendarEngine";
import { getMoonPhasesForDate } from "@/lib/moonEngine";
import type { AlmanacDate, Moon } from "@/types/almanac";

type Props = {
  date: AlmanacDate;
  moons: Moon[];
};

function getNotableClass(notableCount: number, fullOrNewCount: number): string {
  if (notableCount === 3) {
    return "forecast-row forecast-row--triple";
  }
  if (fullOrNewCount >= 2) {
    return "forecast-row forecast-row--double";
  }
  if (notableCount > 0) {
    return "forecast-row forecast-row--notable";
  }
  return "forecast-row";
}

export function MoonForecastPanel({ date, moons }: Props) {
  const rows = [];
  let cursor = { ...date };

  for (let offset = 0; offset < 30; offset += 1) {
    const moonPhases = getMoonPhasesForDate(cursor.epoch, moons);
    const fullOrNewCount = moonPhases.filter((moon) => moon.phaseFamily === "full" || moon.phaseFamily === "new").length;
    const notableCount = moonPhases.filter((moon) => moon.phaseName === "Full Moon" || moon.phaseName === "New Moon").length;

    rows.push({
      offset,
      epoch: cursor.epoch,
      weekday: getWeekday(cursor.epoch),
      dateLabel: `Year ${cursor.year}, ${getMonthName(cursor.monthIndex)} ${cursor.day}`,
      moonPhases,
      rowClass: getNotableClass(notableCount, fullOrNewCount)
    });

    cursor = advanceOneDay(cursor);
  }

  return (
    <section className="panel forecast-panel">
      <h2>30-Day Moon Forecast</h2>
      <div className="forecast-wrap">
        <table className="forecast-table">
          <thead>
            <tr>
              <th>+Day</th>
              <th>Date</th>
              <th>Weekday</th>
              <th>Vaeros</th>
              <th>Kirmia</th>
              <th>Talas</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.epoch} className={row.rowClass}>
                <td data-label="+Day">{row.offset}</td>
                <td data-label="Date">{row.dateLabel}</td>
                <td data-label="Weekday">{row.weekday}</td>
                {row.moonPhases.map((moon) => (
                  <td key={moon.name} data-label={moon.name}>
                    <strong>{moon.phaseName}</strong>
                    <div>{moon.illuminationPercent}% illum.</div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="forecast-legend">Highlights: single Full/New, double Full/New overlap, and triple-moon notable alignment.</p>
    </section>
  );
}
