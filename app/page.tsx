"use client";

import { useEffect, useMemo, useState } from "react";
import { AlmanacEntryPanel } from "@/components/AlmanacEntryPanel";
import { DatePanel } from "@/components/DatePanel";
import { DateControls } from "@/components/DateControls";
import { EventPanel } from "@/components/EventPanel";
import { ExportPanel } from "@/components/ExportPanel";
import { GmEventControls } from "@/components/GmEventControls";
import { MoonPanel } from "@/components/MoonPanel";
import { MoonForecastPanel } from "@/components/MoonForecastPanel";
import { RegionPanel } from "@/components/RegionPanel";
import { SessionBriefPanel } from "@/components/SessionBriefPanel";
import { NewsPanel } from "@/components/NewsPanel";
import { UpcomingEventsPanel } from "@/components/UpcomingEventsPanel";
import { WeatherPanel } from "@/components/WeatherPanel";
import { WeatherForecastPanel } from "@/components/WeatherForecastPanel";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import { TimeControls } from "@/components/TimeControls";
import { TransitLegendPanel } from "@/components/TransitLegendPanel";
import { advanceOneDay, almanacData, dayOfYear, getMonthName, getWeekday } from "@/lib/calendarEngine";
import { clearCampaignState, defaultCampaignState, loadCampaignState, saveCampaignState, type NewsDensity, type UpcomingRangeKey, type ViewMode } from "@/lib/campaignState";
import { getEventsForDate, getUpcomingEvents } from "@/lib/eventEngine";
import { getEventImpactsForDate } from "@/lib/eventImpactEngine";
import { generateDailyAlmanacEntry } from "@/lib/almanacProseEngine";
import { getWeatherForDate } from "@/lib/weatherEngine";
import { generateDailyNews } from "@/lib/newsEngine";
import type { SessionBriefMode } from "@/lib/sessionBriefEngine";
import type { AlmanacDate } from "@/types/almanac";

const initialDate: AlmanacDate = { ...almanacData.currentDate };

export default function HomePage() {
  const defaults = useMemo(() => defaultCampaignState(), []);
  const [date, setDate] = useState<AlmanacDate>(defaults.date);
  const [gmEnabled, setGmEnabled] = useState(defaults.gmEnabled);
  const [viewMode, setViewMode] = useState<ViewMode>(defaults.viewMode);
  const [selectedRegionId, setSelectedRegionId] = useState(defaults.selectedRegionId);
  const [sessionBriefMode, setSessionBriefMode] = useState<SessionBriefMode>(defaults.sessionBriefMode ?? "compact");
  const [upcomingRangeKey, setUpcomingRangeKey] = useState<UpcomingRangeKey>(defaults.upcomingRangeKey ?? "30");
  const [triggeredEventIds, setTriggeredEventIds] = useState<string[]>([]);
  const [newsDensity, setNewsDensity] = useState<NewsDensity>(defaults.newsDensity ?? "standard");
  const [storageMessage, setStorageMessage] = useState("Using default campaign date.");

  useEffect(() => {
    const saved = loadCampaignState();
    if (!saved) return;
    setDate(saved.date);
    setGmEnabled(saved.gmEnabled);
    setSelectedRegionId(saved.selectedRegionId);
    setViewMode(saved.viewMode);
    setSessionBriefMode(saved.sessionBriefMode ?? "compact");
    setUpcomingRangeKey(saved.upcomingRangeKey ?? "30");
    setTriggeredEventIds(saved.triggeredEventIds);
    setNewsDensity(saved.newsDensity ?? "standard");
    setStorageMessage("Local state restored.");
  }, []);

  useEffect(() => {
    saveCampaignState({ date, gmEnabled, viewMode, selectedRegionId, sessionBriefMode, upcomingRangeKey, triggeredEventIds, newsDensity });
    setStorageMessage("Campaign state saved locally.");
  }, [date, gmEnabled, viewMode, selectedRegionId, sessionBriefMode, upcomingRangeKey, triggeredEventIds, newsDensity]);


  const effectiveGmEnabled = viewMode === "gm" && gmEnabled;

  const monthName = getMonthName(date.monthIndex);
  const weekday = getWeekday(date.epoch);
  const doy = dayOfYear(date.monthIndex, date.day);

  const todaysEvents = useMemo(
    () => getEventsForDate(date, effectiveGmEnabled, triggeredEventIds),
    [date, effectiveGmEnabled, triggeredEventIds]
  );

  const weather = useMemo(
    () => getWeatherForDate(date, selectedRegionId, almanacData.weatherProfiles, almanacData.moons),
    [date, selectedRegionId]
  );

  const selectedRegion = useMemo(
    () => almanacData.regions.find((region) => region.id === selectedRegionId) ?? almanacData.regions[0],
    [selectedRegionId]
  );



  const eventImpact = useMemo(() =>
    getEventImpactsForDate({
      date,
      events: almanacData.events,
      weather,
      region: selectedRegion,
      gmEnabled: effectiveGmEnabled
    }),
    [date, weather, selectedRegion, effectiveGmEnabled]
  );

  const civicImpactLine = eventImpact.phase === "active" ? eventImpact.combinedAdvisory : null;

  const gmEvents = useMemo(
    () => almanacData.events.filter((event) => event.gmEvent || event.visibility === "conditional"),
    []
  );

  const almanacEntry = useMemo(
    () => generateDailyAlmanacEntry({ date, region: selectedRegion, moons: almanacData.moons, weather, events: todaysEvents, gmEnabled: effectiveGmEnabled }),
    [date, selectedRegion, weather, todaysEvents, effectiveGmEnabled]
  );

  const newsItems = useMemo(
    () =>
      generateDailyNews({
        date,
        region: selectedRegion,
        moons: almanacData.moons,
        weather,
        events: todaysEvents,
        eventImpacts: eventImpact,
        gmEnabled: effectiveGmEnabled,
        triggeredEventIds,
        itemTarget: newsDensity === "brief" ? 3 : newsDensity === "standard" ? 5 : 8
      }),
    [date, selectedRegion, weather, todaysEvents, eventImpact, effectiveGmEnabled, triggeredEventIds, newsDensity]
  );

  const numberOfUpcomingDays = useMemo(() => {
    if (upcomingRangeKey === "30") return 30;
    if (upcomingRangeKey === "60") return 60;
    return date.day <= 1 ? 1 : date.day;
  }, [date.day, upcomingRangeKey]);

  const upcomingEvents = useMemo(
    () => getUpcomingEvents(date, numberOfUpcomingDays, effectiveGmEnabled, triggeredEventIds),
    [date, numberOfUpcomingDays, effectiveGmEnabled, triggeredEventIds]
  );

  function toggleTriggered(eventId: string) {
    setTriggeredEventIds((prev) => (prev.includes(eventId) ? prev.filter((id) => id !== eventId) : [...prev, eventId]));
  }

  function resetLocalCampaignState() {
    if (!window.confirm("Clear local campaign state and reset defaults?")) return;
    clearCampaignState();
    const resetState = defaultCampaignState();
    setDate(resetState.date);
    setSelectedRegionId(resetState.selectedRegionId);
    setGmEnabled(resetState.gmEnabled);
    setViewMode(resetState.viewMode);
    setSessionBriefMode("compact");
    setUpcomingRangeKey("30");
    setTriggeredEventIds([]);
    setNewsDensity("standard");
    setStorageMessage("Using default campaign date.");
  }

  return (
    <main>
      <div className="app-shell">
        <ServiceWorkerRegister />
        <header className="header">
          <div className="header-emblem" aria-hidden="true">
            <div className="seal-ring">
              <span className="star-mark">✶</span>
              <span className="moon-mark moon-mark-vaeros">◐</span>
              <span className="moon-mark moon-mark-kirmia">◑</span>
              <span className="moon-mark moon-mark-talas">◒</span>
            </div>
          </div>
          <div>
            <h1>Novendragos Civic Almanac</h1>
            <p className="subtitle">Municipal temporal instrument, district edition.</p>
            <p className="storage-status">{storageMessage}</p>
          </div>
        </header>

        <div className="top-stack">
          <div className="controls">
            <button onClick={() => setDate((prev) => advanceOneDay(prev))}>Advance One Day</button>
            <button className="secondary" onClick={() => setDate(initialDate)}>Reset Campaign Date</button>
            <button className="secondary" onClick={resetLocalCampaignState}>Reset Local Campaign State</button>
            <div className={`view-mode-switch view-mode-${viewMode}`} role="group" aria-label="View mode">
              <button className={viewMode === "gm" ? "is-active" : ""} onClick={() => setViewMode("gm")}>GM View</button>
              <button className={viewMode === "player" ? "is-active" : ""} onClick={() => setViewMode("player")}>Player View</button>
            </div>
            {viewMode === "gm" ? (
              <label className="toggle">
                <input type="checkbox" checked={gmEnabled} onChange={(e) => setGmEnabled(e.target.checked)} />
                <span className="toggle-track" aria-hidden="true" />
                <span>GM Events</span>
              </label>
            ) : null}
          </div>

          <RegionPanel regions={almanacData.regions} selectedRegionId={selectedRegionId} onChange={setSelectedRegionId} />
          <DateControls date={date} months={almanacData.calendar.months} onSetDate={setDate} />
          <TimeControls date={date} onSetDate={setDate} />
        </div>

        <section className="status-register-block panel">
          <div className="status-register-grid">
            <div className="current-date-area">
              <DatePanel date={date} monthName={monthName} weekday={weekday} dayOfYear={doy} />
            </div>
            <div className="moons-area">
              <MoonPanel moons={almanacData.moons} epoch={date.epoch} />
            </div>
            <div className="festival-area">
              <EventPanel events={todaysEvents} gmEnabled={effectiveGmEnabled} eventImpact={eventImpact} />
            </div>
          </div>
        </section>

        <section className="conditions-dispatch-grid">
          <WeatherPanel key={`${selectedRegionId}-${date.epoch}`} weather={weather} />
          <AlmanacEntryPanel title={almanacEntry.title} entry={almanacEntry.entry} date={date} civicImpactLine={civicImpactLine} />
        </section>


        <NewsPanel date={date} region={selectedRegion} moons={almanacData.moons} weather={weather} events={todaysEvents} eventImpact={eventImpact} gmEnabled={effectiveGmEnabled} triggeredEventIds={triggeredEventIds} density={newsDensity} onDensityChange={setNewsDensity} items={newsItems} viewMode={viewMode} />

        <UpcomingEventsPanel date={date} gmEnabled={effectiveGmEnabled} rangeKey={upcomingRangeKey} onRangeChange={setUpcomingRangeKey} triggeredEventIds={triggeredEventIds} upcomingEvents={upcomingEvents} />

        <TransitLegendPanel />

        <SessionBriefPanel date={date} region={selectedRegion} moons={almanacData.moons} weather={weather} events={todaysEvents} almanacEntry={almanacEntry} gmEnabled={effectiveGmEnabled} mode={sessionBriefMode} onModeChange={setSessionBriefMode} eventImpact={eventImpact} newsItems={newsItems} newsDensity={newsDensity} viewMode={viewMode} />
        {viewMode === "gm" && effectiveGmEnabled ? <GmEventControls events={gmEvents} triggeredEventIds={triggeredEventIds} onToggleTriggered={toggleTriggered} /> : null}
        <ExportPanel date={date} region={selectedRegion} moons={almanacData.moons} weather={weather} events={todaysEvents} almanacEntry={almanacEntry} sessionBriefMode={sessionBriefMode} newsItems={newsItems} upcomingEvents={upcomingEvents} gmEnabled={effectiveGmEnabled} viewMode={viewMode} />

        <p className="install-note">Installable app support enabled. Use your browser’s install option to add the Almanac to your device.</p>

        <section className="forecast-section">
          <WeatherForecastPanel date={date} regionId={selectedRegionId} weatherProfiles={almanacData.weatherProfiles} moons={almanacData.moons} />
          <MoonForecastPanel date={date} moons={almanacData.moons} />
        </section>
      </div>
    </main>
  );
}
