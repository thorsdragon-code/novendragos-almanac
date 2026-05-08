"use client";

import { generateDailyNews, type NewsItem } from "@/lib/newsEngine";
import type { AlmanacDate, AlmanacEvent, EventImpactResult, Moon, Region, WeatherResult } from "@/types/almanac";
import { useEffect, useMemo } from "react";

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
  onNewsGenerated?: (news: NewsItem[]) => void;
};

const DENSITY_TARGET: Record<NewsDensity, number> = { brief: 3, standard: 5, full: 8 };

export function NewsPanel(props: Props) {
  const items = useMemo(() => generateDailyNews({
    date: props.date,
    region: props.region,
    moons: props.moons,
    weather: props.weather,
    events: props.events,
    eventImpacts: props.eventImpact,
    gmEnabled: props.gmEnabled,
    triggeredEventIds: props.triggeredEventIds,
    itemTarget: DENSITY_TARGET[props.density]
  }), [props]);

  useEffect(() => {
    props.onNewsGenerated?.(items);
  }, [items, props]);

  return (
    <section className="panel news-panel">
      <div className="news-header">
        <h2>Civic News Register</h2>
        <div className="news-density-controls">
          {(["brief", "standard", "full"] as NewsDensity[]).map((density) => (
            <button key={density} type="button" className={`secondary ${props.density === density ? "news-density-active" : ""}`} onClick={() => props.onDensityChange(density)}>
              {density === "brief" ? "Brief: 3" : density === "standard" ? "Standard: 5" : "Full: 8"}
            </button>
          ))}
        </div>
      </div>

      <div className="news-list">
        {items.map((item) => (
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
