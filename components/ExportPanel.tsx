"use client";

import { useMemo, useState } from "react";
import { formatCivicDispatchMarkdown, formatFullDayRecordMarkdown, formatNewsRegisterMarkdown, formatSessionBriefMarkdown, formatUpcomingCalendarMarkdown } from "@/lib/exportEngine";
import type { SessionBriefMode } from "@/lib/sessionBriefEngine";
import type { NewsItem } from "@/lib/newsEngine";
import type { AlmanacDate, AlmanacEvent, Moon, Region, WeatherResult } from "@/types/almanac";

type UpcomingEventRecord = { date: AlmanacDate; event: AlmanacEvent };

type Props = {
  date: AlmanacDate;
  region: Region;
  moons: Moon[];
  weather: WeatherResult;
  events: AlmanacEvent[];
  almanacEntry: { title: string; entry: string };
  sessionBriefMode: SessionBriefMode;
  newsItems: NewsItem[];
  upcomingEvents: UpcomingEventRecord[];
  gmEnabled: boolean;
  viewMode: "gm" | "player";
};

export function ExportPanel(props: Props) {
  const [mode, setMode] = useState<"public" | "gm">(props.viewMode === "player" ? "public" : "public");
  const [status, setStatus] = useState("");

  const effectiveMode = props.viewMode === "player" ? "public" : mode;
  const exportInput = useMemo(() => ({ ...props, mode: effectiveMode }), [props, effectiveMode]);
  const fullDayRecord = useMemo(() => formatFullDayRecordMarkdown(exportInput), [exportInput]);

  async function copy(text: string, ok: string) {
    try {
      await navigator.clipboard.writeText(text);
      setStatus(ok);
    } catch {
      setStatus("Copy failed. Select and copy manually.");
    }
  }

  function downloadFullDayRecord() {
    const fileName = `novendragos-almanac-${props.date.year}-${props.region.name.toLowerCase()}-${props.date.day}.md`;
    const blob = new Blob([fullDayRecord], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="panel export-panel">
      <div className="export-header">
        <h2>Export / Share Tools</h2>
        <div className="export-mode-controls" role="group" aria-label="Export mode">
          <button className={effectiveMode === "public" ? "is-active" : ""} onClick={() => setMode("public")}>Public Export</button>
          {props.viewMode === "gm" ? <button className={effectiveMode === "gm" ? "is-active" : ""} onClick={() => setMode("gm")}>GM Export</button> : null}
        </div>
      </div>
      {effectiveMode === "gm" && !props.gmEnabled ? <p className="export-note">Enable GM Events to include GM-only material.</p> : null}
      {props.viewMode === "player" ? <p className="export-note">Player View only allows public-safe exports.</p> : null}

      <div className="export-actions">
        <button onClick={() => copy(formatCivicDispatchMarkdown(exportInput), "Copied Civic Dispatch.")}>Copy Civic Dispatch</button>
        <button onClick={() => copy(formatSessionBriefMarkdown(exportInput), "Copied Session Brief.")}>Copy Session Brief</button>
        <button onClick={() => copy(formatNewsRegisterMarkdown(exportInput), "Copied Civic News Register.")}>Copy Civic News Register</button>
        <button onClick={() => copy(props.events.map((event) => `- ${event.name}: ${event.tableEffects.join(", ")} | ${event.almanacNote}`).join("\n") || "- None posted.", "Copied Festival Register.")}>Copy Festival Register</button>
        <button onClick={() => copy(formatUpcomingCalendarMarkdown(exportInput), "Copied Upcoming Civic Calendar.")}>Copy Upcoming Civic Calendar</button>
        <button onClick={() => copy(fullDayRecord, "Copied Full Day Record.")}>Copy Full Day Record</button>
        <button className="secondary" onClick={downloadFullDayRecord}>Download Full Day Record as .md</button>
      </div>

      {status ? <p className="export-status">{status}</p> : null}
    </section>
  );
}
