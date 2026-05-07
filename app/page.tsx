"use client";

import { useMemo, useState } from "react";
import { AlmanacEntryPanel } from "@/components/AlmanacEntryPanel";
import { DatePanel } from "@/components/DatePanel";
import { DateControls } from "@/components/DateControls";
import { EventPanel } from "@/components/EventPanel";
import { MoonPanel } from "@/components/MoonPanel";
import { MoonForecastPanel } from "@/components/MoonForecastPanel";
import { RegionPanel } from "@/components/RegionPanel";
import { WeatherPanel } from "@/components/WeatherPanel";
import { WeatherForecastPanel } from "@/components/WeatherForecastPanel";
import { advanceOneDay, almanacData, dayOfYear, getEra, getMonthName, getWeekday } from "@/lib/calendarEngine";
import { getFixedEvents } from "@/lib/eventEngine";
import { generateDailyAlmanacEntry } from "@/lib/almanacProseEngine";
import { getWeatherForDate } from "@/lib/weatherEngine";
import type { AlmanacDate } from "@/types/almanac";

const initialDate: AlmanacDate = { ...almanacData.currentDate };

export default function HomePage() {
  const [date, setDate] = useState<AlmanacDate>(initialDate);
  const [gmEnabled, setGmEnabled] = useState(false);
  const [selectedRegionId, setSelectedRegionId] = useState(almanacData.regions[0]?.id ?? "");

  const monthName = getMonthName(date.monthIndex);
  const weekday = getWeekday(date.epoch);
  const eraName = getEra(date.epoch).name;
  const doy = dayOfYear(date.monthIndex, date.day);

  const todaysEvents = useMemo(
    () => getFixedEvents(date.monthIndex, date.day, date.year, gmEnabled),
    [date.monthIndex, date.day, date.year, gmEnabled]
  );

  const weather = useMemo(
    () => getWeatherForDate(date, selectedRegionId, almanacData.weatherProfiles, almanacData.moons),
    [date, selectedRegionId]
  );

  const selectedRegion = useMemo(
    () => almanacData.regions.find((region) => region.id === selectedRegionId) ?? almanacData.regions[0],
    [selectedRegionId]
  );

  const almanacEntry = useMemo(
    () =>
      generateDailyAlmanacEntry({
        date,
        region: selectedRegion,
        moons: almanacData.moons,
        weather,
        events: todaysEvents,
        gmEnabled
      }),
    [date, selectedRegion, weather, todaysEvents, gmEnabled]
  );

  return (
    <main>
      <div className="app-shell">
        <header className="header">
          <h1>Novendragos Civic Almanac</h1>
          <p className="subtitle">Municipal temporal instrument, district edition.</p>
        </header>

        <div className="top-stack">
          <div className="controls">
            <button onClick={() => setDate((prev) => advanceOneDay(prev))}>Advance One Day</button>
            <button className="secondary" onClick={() => setDate(initialDate)}>Reset Campaign Date</button>

            <label className="toggle">
              <input type="checkbox" checked={gmEnabled} onChange={(e) => setGmEnabled(e.target.checked)} />
              <span className="toggle-track" aria-hidden="true" />
              <span>GM Events</span>
            </label>
          </div>

          <RegionPanel
            regions={almanacData.regions}
            selectedRegionId={selectedRegionId}
            onChange={setSelectedRegionId}
          />

          <DateControls date={date} months={almanacData.calendar.months} onSetDate={setDate} />
        </div>

        <AlmanacEntryPanel
          title={almanacEntry.title}
          entry={almanacEntry.entry}
          date={date}
          regionName={selectedRegion.name}
          weatherCode={weather.weatherCode}
        />

        <section className="primary-grid">
          <DatePanel date={date} monthName={monthName} weekday={weekday} eraName={eraName} dayOfYear={doy} />
          <MoonPanel moons={almanacData.moons} epoch={date.epoch} />
        </section>

        <section className="secondary-grid">
          <EventPanel events={todaysEvents} gmEnabled={gmEnabled} />
          <WeatherPanel key={`${selectedRegionId}-${date.epoch}`} weather={weather} />
        </section>

        <section className="forecast-section">
          <MoonForecastPanel date={date} moons={almanacData.moons} />
          <WeatherForecastPanel
            date={date}
            regionId={selectedRegionId}
            weatherProfiles={almanacData.weatherProfiles}
            moons={almanacData.moons}
          />
        </section>
      </div>
    </main>
  );
}
