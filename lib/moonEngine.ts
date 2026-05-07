import type { Moon } from "@/types/almanac";

export type MoonPhaseFamily = "new" | "waxing" | "full" | "waning";

export type MoonPhase = {
  name: string;
  position: number;
  normalized: number;
  illuminationPercent: number;
  phaseName: string;
  phaseFamily: MoonPhaseFamily;
  isWaxing: boolean;
};

function phaseMetadataFromNormalized(normalized: number): {
  phaseName: string;
  phaseFamily: MoonPhaseFamily;
  isWaxing: boolean;
} {
  if (normalized < 0.0625 || normalized >= 0.9375) {
    return { phaseName: "New Moon", phaseFamily: "new", isWaxing: true };
  }
  if (normalized < 0.1875) {
    return { phaseName: "Waxing Crescent", phaseFamily: "waxing", isWaxing: true };
  }
  if (normalized < 0.3125) {
    return { phaseName: "First Quarter", phaseFamily: "waxing", isWaxing: true };
  }
  if (normalized < 0.4375) {
    return { phaseName: "Waxing Gibbous", phaseFamily: "waxing", isWaxing: true };
  }
  if (normalized < 0.5625) {
    return { phaseName: "Full Moon", phaseFamily: "full", isWaxing: false };
  }
  if (normalized < 0.6875) {
    return { phaseName: "Waning Gibbous", phaseFamily: "waning", isWaxing: false };
  }
  if (normalized < 0.8125) {
    return { phaseName: "Last Quarter", phaseFamily: "waning", isWaxing: false };
  }

  return { phaseName: "Waning Crescent", phaseFamily: "waning", isWaxing: false };
}

export function moonPhasePosition(epoch: number, moon: Moon): MoonPhase {
  const position = ((epoch + moon.phaseShift) % moon.cycleDays + moon.cycleDays) % moon.cycleDays;
  const normalized = position / moon.cycleDays;
  const illumination = (1 - Math.cos(2 * Math.PI * normalized)) / 2;
  const illuminationPercent = Math.round(illumination * 100);
  const { phaseName, phaseFamily, isWaxing } = phaseMetadataFromNormalized(normalized);

  return {
    name: moon.name,
    position,
    normalized,
    illuminationPercent,
    phaseName,
    phaseFamily,
    isWaxing
  };
}


export function getMoonPhasesForDate(epoch: number, moons: Moon[]): MoonPhase[] {
  return moons.map((moon) => moonPhasePosition(epoch, moon));
}
