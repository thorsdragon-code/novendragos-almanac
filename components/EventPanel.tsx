import { recurrenceLabelForEvent } from "@/lib/eventEngine";
import type { AlmanacEvent, EventImpactResult } from "@/types/almanac";

type Props = {
  events: AlmanacEvent[];
  gmEnabled: boolean;
  eventImpact: EventImpactResult;
};

export function EventPanel({ events, gmEnabled, eventImpact }: Props) {
  return (
    <section className="panel events-panel">
      <h2>Festival Register</h2>
      {events.length === 0 ? (
        <p>No events for this date.</p>
      ) : (
        <ul className="event-list">
          {events.map((event) => (
            <li key={event.id} className={`event-card ${gmEnabled && (event.gmEvent || event.visibility === "conditional") ? "event-card-gm" : ""}`}>
              <div className="event-header-row">
                <strong>{event.name}</strong>
                <span className="event-badge">{event.primaryCategory}</span>
              </div>
              {event.secondaryCategories.length > 0 ? <p className="event-secondary">Secondary: {event.secondaryCategories.join(", ")}</p> : null}
              {recurrenceLabelForEvent(event) ? <p className="event-secondary">{recurrenceLabelForEvent(event)}</p> : null}
              {gmEnabled ? <p className="event-visibility">Visibility: {event.visibility}</p> : null}
              <div className="event-effects">{event.tableEffects.map((effect) => <span key={`${event.id}-${effect}`} className="event-effect-tag">{effect}</span>)}</div>
              <p className="event-note">{event.almanacNote}</p>
              {eventImpact.eventName === event.name && eventImpact.phase === "active" ? <p className="impact-advisory">Impacts: {eventImpact.combinedAdvisory}</p> : null}
              {gmEnabled && event.gmNote ? <p className="event-gm-note">GM Note: {event.gmNote}</p> : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
