import type { AlmanacDate } from "@/types/almanac";

type Props = {
  title: string;
  entry: string;
  date: AlmanacDate;
};

export function AlmanacEntryPanel({ title, entry, date }: Props) {
  return (
    <section className="panel almanac-entry-panel">
      <h2>{title}</h2>
      <div className="almanac-entry-body">
        {entry.split("\n\n").map((paragraph, index) => (
          <p key={`${date.epoch}-${index}`}>{paragraph}</p>
        ))}
      </div>
    </section>
  );
}
