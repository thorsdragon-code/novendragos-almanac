import { getMonthName } from "@/lib/calendarEngine";
import type { AlmanacEvent } from "@/types/almanac";

type Props = {
  events: AlmanacEvent[];
  gmEnabled: boolean;
};

function recurrenceLabel(event: AlmanacEvent): string | null {
  switch (event.recurrence.kind) {
    case "date-range":
      return `${getMonthName(event.recurrence.start.monthIndex)} ${event.recurrence.start.day}–${getMonthName(event.recurrence.end.monthIndex)} ${event.recurrence.end.day}`;
    case "moon-based":
      return "Moon-based observance";
    case "week-based":
      return `${event.recurrence.ordinal === 3 ? "Third" : `${event.recurrence.ordinal}th`} ${event.recurrence.weekday} of ${getMonthName(event.recurrence.monthIndex)}`;
    default:
      return null;
  }
}

export function EventPanel({ events, gmEnabled }: Props) {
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
              {recurrenceLabel(event) ? <p className="event-secondary">{recurrenceLabel(event)}</p> : null}
              {gmEnabled ? <p className="event-visibility">Visibility: {event.visibility}</p> : null}
              <div className="event-effects">{event.tableEffects.map((effect) => <span key={`${event.id}-${effect}`} className="event-effect-tag">{effect}</span>)}</div>
              <p className="event-note">{event.almanacNote}</p>
              {gmEnabled && event.gmNote ? <p className="event-gm-note">GM Note: {event.gmNote}</p> : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
