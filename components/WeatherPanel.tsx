import type { WeatherResult } from "@/types/almanac";

type Props = { weather: WeatherResult };

export function WeatherPanel({ weather }: Props) {
  return (
    <section className="panel weather-panel">
      <h2>Weather</h2>
      <p className="weather-region">{weather.regionName}</p>
      <p className="weather-record"><strong>Weather Record:</strong> {weather.dateEpoch}</p>
      <p className="weather-record"><strong>Civic Weather Index:</strong> {weather.weatherCode}</p>
      <ul className="weather-list">
        <li><strong>Temperature:</strong> {weather.temperatureBand}</li>
        <li><strong>Condition:</strong> {weather.condition}</li>
        <li><strong>Wind:</strong> {weather.wind}</li>
        <li><strong>Precipitation:</strong> {weather.precipitation}</li>
        <li><strong>Visibility:</strong> {weather.visibility}</li>
        <li><strong>Tidal Intensity:</strong> {weather.tidalIntensity ?? "low"}</li>
        <li><strong>Tidal Influence:</strong> {weather.tidalPhrase ?? "Baseline harbor cycle."}</li>
        <li><strong>Stellar Effect:</strong> {weather.stellarEffect ?? "Standard atmospheric spectrum."}</li>
      </ul>
      <p className="weather-note">{weather.civicNote}</p>
      <p className="weather-variation"><strong>Daily Note:</strong> {weather.dailyVariationNote}</p>
    </section>
  );
}
