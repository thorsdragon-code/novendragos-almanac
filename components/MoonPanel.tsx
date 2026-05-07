import type { Moon } from "@/types/almanac";
import { moonPhasePosition } from "@/lib/moonEngine";

type Props = {
  moons: Moon[];
  epoch: number;
};

const MOON_SIZE_BY_NAME: Record<string, number> = {
  Vaeros: 74,
  Kirmia: 58,
  Talas: 46
};

export function MoonPanel({ moons, epoch }: Props) {
  return (
    <section className="panel">
      <h2>Moons</h2>
      <div className="moons">
        {moons.map((moon) => {
          const phase = moonPhasePosition(epoch, moon);
          const moonSize = MOON_SIZE_BY_NAME[moon.name] ?? 58;

          return (
            <article key={moon.name} className={`moon-card moon-card--${phase.phaseFamily}`}>
              <div
                className="moon-disc"
                style={{
                  ["--phase" as string]: phase.normalized,
                  ["--illumination" as string]: phase.illuminationPercent,
                  ["--moon-size" as string]: `${moonSize}px`
                }}
                aria-label={`${moon.name}, ${phase.phaseName}, ${phase.illuminationPercent} percent illuminated.`}
                role="img"
              />
              <div className="moon-meta">
                <div><strong>{moon.name}</strong></div>
                <div>Phase: {phase.phaseName}</div>
                <div>Illumination: {phase.illuminationPercent}%</div>
                <div>Cycle: {moon.cycleDays} days</div>
                <div>Phase Position: {phase.position.toFixed(2)} ({(phase.normalized * 100).toFixed(1)}%)</div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
