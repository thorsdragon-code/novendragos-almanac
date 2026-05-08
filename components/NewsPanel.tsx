"use client";

import { generateDailyNews, type NewsItem } from "@/lib/newsEngine";
import type { AlmanacDate, AlmanacEvent, EventImpactResult, Moon, Region, WeatherResult } from "@/types/almanac";
import { useMemo } from "react";

export type NewsDensity = "brief" | "standard" | "full";

type Props = {
  date: AlmanacDate;
  region: Region;
  moons: Moon[];
  weather: WeatherResult;
  events: AlmanacEvent[];
  eventImpact: EventImpactResult;
  gmEnabled: boolean;
  triggeredEventIds: string[];
  density: NewsDensity;
  onDensityChange: (density: NewsDensity) => void;
  items?: NewsItem[];
  viewMode: "gm" | "player";
};

const DENSITY_TARGET: Record<NewsDensity, number> = { brief: 3, standard: 5, full: 8 };

export function NewsPanel(props: Props) {
  const {
    date,
    region,
    moons,
    weather,
    events,
    eventImpact,
    gmEnabled,
    triggeredEventIds,
    density,
    onDensityChange,
    items: providedItems
  } = props;

  const eventsKey = events.map((event) => event.id).join("|");
  const triggeredKey = triggeredEventIds.join("|");
  const impactKey = `${eventImpact.phase}-${eventImpact.combinedAdvisory}`;

  const items = useMemo(() => generateDailyNews({
    date,
    region,
    moons,
    weather,
    events,
    eventImpacts: eventImpact,
    gmEnabled,
    triggeredEventIds,
    itemTarget: DENSITY_TARGET[density]
  }), [
    date.epoch,
    date.year,
    date.monthIndex,
    date.day,
    region.id,
    weather.condition,
    weather.tidalIntensity,
    weather.stellarEffect,
    moons,
    events,
    eventImpact.combinedAdvisory,
    eventImpact.phase,
    gmEnabled,
    triggeredEventIds,
    density,
    eventsKey,
    triggeredKey,
    impactKey
  ]);

  const renderItems = providedItems ?? items;

  return (
    <section className="panel news-panel">
      <div className="news-header">
        <h2>Civic News Register</h2>
        <div className="news-density-controls">
          {(["brief", "standard", "full"] as NewsDensity[]).map((option) => (
            <button key={option} type="button" className={`secondary ${density === option ? "news-density-active" : ""}`} onClick={() => onDensityChange(option)}>
              {option === "brief" ? "Brief: 3" : option === "standard" ? "Standard: 5" : "Full: 8"}
            </button>
          ))}
        </div>
      </div>

      <div className="news-list">
        {renderItems.map((item) => (
          <article key={item.id} className={`news-row ${item.visibility === "gm" ? "news-row-gm" : ""}`}>
            <div className="news-meta"><span className="news-category">{item.category}</span><span>{item.source}</span><span className={`news-severity severity-${item.severity}`}>{item.severity}</span></div>
            <h3>{item.headline}</h3>
            <p>{item.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
