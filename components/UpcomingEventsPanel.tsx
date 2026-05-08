import { useMemo } from "react";
import { getMonthName, getWeekday } from "@/lib/calendarEngine";
import { getUpcomingEvents, recurrenceLabelForEvent } from "@/lib/eventEngine";
import type { AlmanacDate } from "@/types/almanac";
import type { UpcomingRangeKey } from "@/lib/campaignState";

type Props = {
  date: AlmanacDate;
  gmEnabled: boolean;
  rangeKey: UpcomingRangeKey;
  onRangeChange: (key: UpcomingRangeKey) => void;
  triggeredEventIds: string[];
  upcomingEvents?: { date: AlmanacDate; event: import("@/types/almanac").AlmanacEvent }[];
};

export function UpcomingEventsPanel({ date, gmEnabled, rangeKey, onRangeChange, triggeredEventIds, upcomingEvents }: Props) {
  const numberOfDays = useMemo(() => {
    if (rangeKey === "30") return 30;
    if (rangeKey === "60") return 60;
    return date.day <= 1 ? 1 : date.day;
  }, [date.day, rangeKey]);

  const upcoming = useMemo(
    () => upcomingEvents ?? getUpcomingEvents(date, numberOfDays, gmEnabled, triggeredEventIds),
    [date, numberOfDays, gmEnabled, triggeredEventIds, upcomingEvents]
  );

  return (
    <section className="panel upcoming-events-panel">
      <div className="upcoming-events-header">
        <h2>Upcoming Civic Calendar</h2>
        <div className="range-controls" role="group" aria-label="Upcoming event range">
          <button className={rangeKey === "30" ? "is-active" : ""} onClick={() => onRangeChange("30")}>30 days</button>
          <button className={rangeKey === "60" ? "is-active" : ""} onClick={() => onRangeChange("60")}>60 days</button>
          <button className={rangeKey === "month" ? "is-active" : ""} onClick={() => onRangeChange("month")}>Current month</button>
        </div>
      </div>

      {upcoming.length === 0 ? (
        <p>No public observances entered in this range.</p>
      ) : (
        <ul className="upcoming-events-list">
          {upcoming.map(({ date: eventDate, event }) => {
            const recurrenceLabel = recurrenceLabelForEvent(event);

            return (
              <li
                key={`${event.id}-${eventDate.epoch}`}
                className={`upcoming-event-card ${event.recurrence.kind === "date-range" ? "upcoming-event-card-range" : ""}`}
              >
                <div className="upcoming-event-date-row">
                  <strong>{getMonthName(eventDate.monthIndex)} {eventDate.day}, {eventDate.year}</strong>
                  <span>{getWeekday(eventDate.epoch)}</span>
                </div>
                <div className="upcoming-event-title-row">
                  <strong>{event.name}</strong>
                  {gmEnabled && event.gmEvent ? <span className="gm-marker">GM</span> : null}
                </div>
                <div className="upcoming-event-badges">
                  <span className="event-badge">{event.primaryCategory}</span>
                  {event.secondaryCategories.map((category) => <span key={`${event.id}-${category}`} className="event-badge event-badge-secondary">{category}</span>)}
                </div>
                {recurrenceLabel ? <p className="event-secondary">{recurrenceLabel}</p> : null}
                <div className="event-effects">
                  {event.tableEffects.slice(0,4).map((effect) => <span key={`${event.id}-${eventDate.epoch}-${effect}`} className="event-effect-tag">{effect}</span>)}
                </div>
                <p className="event-secondary">Effects: {event.tableEffects.join(", ")}</p>
                <details className="upcoming-note">
                  <summary>Almanac note</summary>
                  <p className="event-note">{event.almanacNote}</p>
                </details>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
