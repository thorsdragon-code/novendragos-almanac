import { recurrenceLabelForEvent } from "@/lib/eventEngine";
import type { AlmanacEvent } from "@/types/almanac";

type Props = {
  events: AlmanacEvent[];
  triggeredEventIds: string[];
  onToggleTriggered: (eventId: string) => void;
};

export function GmEventControls({ events, triggeredEventIds, onToggleTriggered }: Props) {
  if (events.length === 0) return null;

  return (
    <section className="panel gm-controls-panel">
      <h2>GM Event Controls</h2>
      <p className="gm-controls-subtitle">Conditional events are tracked locally for this browser only.</p>
      <ul className="gm-event-list">
        {events.map((event) => {
          const triggered = triggeredEventIds.includes(event.id);
          const recurrenceLabel = recurrenceLabelForEvent(event) ?? "Fixed civic recurrence";
          return (
            <li key={event.id} className="gm-event-item">
              <div>
                <p className="gm-event-name">{event.name}</p>
                <p className="gm-event-meta">{recurrenceLabel} · Visibility: {event.visibility}</p>
                <p className="gm-event-meta">Triggered: {triggered ? "Yes" : "No"}</p>
                {event.gmNote ? <p className="event-gm-note">GM Note: {event.gmNote}</p> : null}
              </div>
              <button type="button" className="secondary" onClick={() => onToggleTriggered(event.id)}>
                {triggered ? "Mark Not Triggered" : "Mark Triggered"}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
