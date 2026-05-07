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
      <div className="moons">
        {moons.map((moon) => {
          const phase = moonPhasePosition(epoch, moon);
          return (
            <div key={moon.name} className="moon-row">
              <div className="moon-disc" aria-label={`${moon.name} moon placeholder disc`} />
              <div className="moon-meta">
                <div><strong>{moon.name}</strong></div>
                <div>Cycle: {moon.cycleDays} days</div>
                <div>Phase Position: {phase.position.toFixed(2)} ({(phase.normalized * 100).toFixed(1)}%)</div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
