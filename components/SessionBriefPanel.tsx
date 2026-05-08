"use client";

import { useMemo, useState } from "react";
import { generateSessionBrief, type SessionBriefMode } from "@/lib/sessionBriefEngine";
import type { NewsItem } from "@/lib/newsEngine";
import type { AlmanacDate, AlmanacEvent, EventImpactResult, Moon, Region, WeatherResult } from "@/types/almanac";

type Props = {
  date: AlmanacDate;
  region: Region;
  moons: Moon[];
  weather: WeatherResult;
  events: AlmanacEvent[];
  almanacEntry: { title: string; entry: string };
  gmEnabled: boolean;
  mode: SessionBriefMode;
  onModeChange: (mode: SessionBriefMode) => void;
  eventImpact: EventImpactResult;
  newsItems: NewsItem[];
  newsDensity: "brief" | "standard" | "full";
  viewMode: "gm" | "player";
};

export function SessionBriefPanel(props: Props) {
  const [copyMessage, setCopyMessage] = useState<string>("");

  const brief = useMemo(
    () =>
      generateSessionBrief({
        ...props,
        mode: props.mode
      }),
    [props]
  );

  const briefText = props.mode === "compact" ? brief.compactText : brief.fullText;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(briefText);
      setCopyMessage("Session brief copied.");
    } catch {
      setCopyMessage("Copy failed. Select and copy the brief manually.");
    }
  }

  return (
    <section className="panel session-brief-panel">
      <div className="session-brief-header">
        <h2>{brief.title}</h2>
        <div className="session-brief-actions">
          <label className="toggle">
            <input type="checkbox" checked={props.mode === "full"} onChange={(e) => props.onModeChange(e.target.checked ? "full" : "compact")} />
            <span className="toggle-track" aria-hidden="true" />
            <span>{props.mode === "full" ? "Full" : "Compact"}</span>
          </label>
          <button type="button" onClick={handleCopy}>Copy Session Brief</button>
        </div>
      </div>

      <div className="session-brief-grid">
        {brief.displaySections.map((section) => (
          <div key={section.label} className="session-brief-row">
            <p className="session-brief-label">{section.label}</p>
            <p className="session-brief-text">{section.text}</p>
          </div>
        ))}
      </div>
      {props.eventImpact.phase !== "none" ? (
        <div className="session-impact-block">
          <p className="session-brief-label">Event Impacts</p>
          <p className="impact-advisory">{props.eventImpact.combinedAdvisory}</p>
          <div className="event-effects">{props.eventImpact.tags.map((tag) => <span key={tag} className="event-effect-tag">{tag}</span>)}</div>
        </div>
      ) : null}

      <pre className="session-brief-export">{briefText}</pre>
      {copyMessage ? <p className="session-brief-copy-message">{copyMessage}</p> : null}
    </section>
  );
}
