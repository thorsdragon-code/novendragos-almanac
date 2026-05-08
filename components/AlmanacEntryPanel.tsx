import type { AlmanacDate, EventImpactResult } from "@/types/almanac";

type Props = {
  title: string;
  entry: string;
  date: AlmanacDate;
  civicImpactLine?: string | null;
};

export function AlmanacEntryPanel({ title, entry, date, civicImpactLine }: Props) {
  return (
    <section className="panel almanac-entry-panel">
      <h2>{title}</h2>
      <div className="almanac-entry-body">
        {entry.split("\n\n").map((paragraph, index) => (
          <p key={`${date.epoch}-${index}`}>{paragraph}</p>
        ))}
      </div>
      {civicImpactLine ? <p className="impact-advisory civic-dispatch-impact">{civicImpactLine}</p> : null}
    </section>
  );
}
