import type { AlmanacDate } from "@/types/almanac";

type Props = {
  title: string;
  entry: string;
  date: AlmanacDate;
  regionName: string;
  weatherCode?: string;
};

export function AlmanacEntryPanel({ title, entry, date, regionName, weatherCode }: Props) {
  return (
    <section className="panel almanac-entry-panel">
      <h2>{title}</h2>
      <p className="almanac-meta">
        Record {date.epoch} · {regionName}
        {weatherCode ? ` · Civic Weather Index ${weatherCode}` : ""}
      </p>
      <div className="almanac-entry-body">
        {entry.split("\n\n").map((paragraph, index) => (
          <p key={`${date.epoch}-${regionName}-${index}`}>{paragraph}</p>
        ))}
      </div>
    </section>
  );
}
