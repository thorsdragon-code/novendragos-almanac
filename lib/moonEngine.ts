import type { Moon } from "@/types/almanac";

export type MoonPhase = {
  name: string;
  position: number;
  normalized: number;
};

export function moonPhasePosition(epoch: number, moon: Moon): MoonPhase {
  const position = ((epoch + moon.phaseShift) % moon.cycleDays + moon.cycleDays) % moon.cycleDays;
  return {
    name: moon.name,
    position,
    normalized: position / moon.cycleDays
  };
}
