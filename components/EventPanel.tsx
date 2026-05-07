import type { FixedEvent } from "@/types/almanac";

type Props = {
  events: FixedEvent[];
};

export function EventPanel({ events }: Props) {
  return (
    <section className="panel event-panel">
      <h2>Events</h2>
      {events.length === 0 ? (
        <p>No events for this date.</p>
      ) : (
        <ul>
          {events.map((event) => (
            <li key={`${event.name}-${event.monthIndex}-${event.day}`}>
              {event.name} ({event.visibility})
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
