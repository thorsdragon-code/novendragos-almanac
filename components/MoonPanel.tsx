import type { Moon } from "@/types/almanac";
import { moonPhasePosition } from "@/lib/moonEngine";

type Props = {
  moons: Moon[];
  epoch: number;
};

export function MoonPanel({ moons, epoch }: Props) {
  return (
    <section className="panel">
      <h2>Moons</h2>
      {moons.map((moon) => {
        const phase = moonPhasePosition(epoch, moon);
        return (
          <div key={moon.name} style={{ display: "flex", gap: "0.75rem", alignItems: "center", marginBottom: "0.75rem" }}>
            <div className="moon-disc" aria-label={`${moon.name} moon placeholder disc`} />
            <div>
              <div><strong>{moon.name}</strong></div>
              <div>Cycle: {moon.cycleDays} days</div>
              <div>Phase Position: {phase.position.toFixed(2)} ({(phase.normalized * 100).toFixed(1)}%)</div>
            </div>
          </div>
        );
      })}
    </section>
  );
}
