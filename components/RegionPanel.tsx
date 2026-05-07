import type { Region } from "@/types/almanac";

type Props = {
  regions: Region[];
  selectedRegionId: string;
  onChange: (regionId: string) => void;
};

export function RegionPanel({ regions, selectedRegionId, onChange }: Props) {
  return (
    <section className="panel region-panel">
      <h2>Region</h2>
      <label htmlFor="region-select">Civic Region</label>
      <select
        id="region-select"
        className="region-select"
        value={selectedRegionId}
        onChange={(e) => onChange(e.target.value)}
      >
        {regions.map((region) => (
          <option key={region.id} value={region.id}>
            {region.name}
          </option>
        ))}
      </select>
    </section>
  );
}
