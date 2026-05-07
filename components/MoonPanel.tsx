import type { Moon } from "@/types/almanac";
import { moonPhasePosition } from "@/lib/moonEngine";

type Props = {
  moons: Moon[];
  epoch: number;
};

const MOON_VISUALS_BY_NAME: Record<string, { size: number; relativeSize: string; subtitle: string }> = {
  Vaeros: {
    size: 92,
    relativeSize: "Large",
    subtitle: "Slow dominant tide"
  },
  Kirmia: {
    size: 68,
    relativeSize: "Medium",
    subtitle: "Regular civic tide"
  },
  Talas: {
    size: 48,
    relativeSize: "Small",
    subtitle: "Fast pulse tide"
  }
};

function MoonDisc({ name, phaseName, illuminationPercent, isWaxing, size }: {
  name: string;
  phaseName: string;
  illuminationPercent: number;
  isWaxing: boolean;
  size: number;
}) {
  const ratio = illuminationPercent / 100;
  const rx = Math.max(0, Math.min(1, Math.abs(1 - 2 * ratio))) * 50;
  const offset = (50 - rx) * (isWaxing ? -1 : 1);

  return (
    <div className="moon-visual" style={{ ["--moon-size" as string]: `${size}px` }}>
      <svg
        className="moon-disc"
        viewBox="0 0 100 100"
        role="img"
        aria-label={`${name}, ${phaseName}, ${illuminationPercent} percent illuminated.`}
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <clipPath id={`${name}-clip`}>
            <circle cx="50" cy="50" r="48" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${name}-clip)`}>
          <rect x="0" y="0" width="100" height="100" className="moon-shadow" />
          <circle cx="50" cy="50" r="50" className="moon-light" />
          {illuminationPercent < 100 && (
            <ellipse cx={50 + offset} cy="50" rx={rx} ry="50" className="moon-shadow" />
          )}
          {phaseName === "First Quarter" && <rect x="0" y="0" width="50" height="100" className="moon-shadow" />}
          {phaseName === "Last Quarter" && <rect x="50" y="0" width="50" height="100" className="moon-shadow" />}
          {phaseName === "New Moon" && <rect x="0" y="0" width="100" height="100" className="moon-shadow" />}
        </g>
        <circle cx="50" cy="50" r="48" className="moon-rim" />
      </svg>
    </div>
  );
}

export function MoonPanel({ moons, epoch }: Props) {
  return (
    <section className="panel moon-panel">
      <h2>Moons</h2>
      <div className="moons">
        {moons.map((moon) => {
          const phase = moonPhasePosition(epoch, moon);
          const visual = MOON_VISUALS_BY_NAME[moon.name] ?? {
            size: 68,
            relativeSize: "Medium",
            subtitle: "Documented lunar body"
          };

          return (
            <article key={moon.name} className={`moon-card moon-card--${phase.phaseFamily}`}>
              <MoonDisc
                name={moon.name}
                phaseName={phase.phaseName}
                illuminationPercent={phase.illuminationPercent}
                isWaxing={phase.isWaxing}
                size={visual.size}
              />
              <div className="moon-meta">
                <div className="moon-meta-title">
                  <strong>{moon.name}</strong>
                  <span className="moon-size-label">{visual.relativeSize}</span>
                </div>
                <div className="moon-subtitle">{visual.subtitle}</div>
                <div className="moon-phase-label">{phase.phaseName}</div>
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
