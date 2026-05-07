import { advanceOneDay, getMonthName } from "@/lib/calendarEngine";
import { getWeatherForDate } from "@/lib/weatherEngine";
import type { AlmanacDate, WeatherProfile } from "@/types/almanac";

type Props = {
  date: AlmanacDate;
  regionId: string;
  weatherProfiles: WeatherProfile[];
};

export function WeatherForecastPanel({ date, regionId, weatherProfiles }: Props) {
  const rows = [];
  let cursor = { ...date };

  for (let offset = 0; offset < 7; offset += 1) {
    const weather = getWeatherForDate(cursor, regionId, weatherProfiles);
    rows.push({
      offset,
      epoch: cursor.epoch,
      dateLabel: `Year ${cursor.year}, ${getMonthName(cursor.monthIndex)} ${cursor.day}`,
      weather
    });
    cursor = advanceOneDay(cursor);
  }

  return (
    <section className="panel forecast-panel weather-forecast-panel">
      <h2>7-Day Weather Outlook</h2>
      <div className="forecast-wrap">
        <table className="forecast-table weather-forecast-table">
          <thead>
            <tr>
              <th>+Day</th>
              <th>Date</th>
              <th>Region</th>
              <th>Condition</th>
              <th>Temperature</th>
              <th>Precipitation</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.epoch}>
                <td>{row.offset}</td>
                <td>{row.dateLabel}</td>
                <td>{row.weather.regionName}</td>
                <td>{row.weather.condition}</td>
                <td>{row.weather.temperatureBand}</td>
                <td>{row.weather.precipitation}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
