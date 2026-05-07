import type { AlmanacDate, WeatherConditionSet, WeatherProfile, WeatherResult } from "@/types/almanac";

function normalizeSeed(seed: number): number {
  return ((seed % 2147483647) + 2147483647) % 2147483647;
}

function hashString(text: string): number {
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function seededUnitInterval(seed: number): number {
  const value = normalizeSeed(seed * 48271 + 17);
  return value / 2147483647;
}

function chooseByWeight(entries: WeatherConditionSet[], seed: number): WeatherConditionSet {
  const totalWeight = entries.reduce((sum, entry) => sum + entry.weight, 0);
  if (totalWeight <= 0) {
    return entries[0];
  }

  const threshold = seededUnitInterval(seed) * totalWeight;
  let cumulative = 0;

  for (const entry of entries) {
    cumulative += entry.weight;
    if (threshold <= cumulative) {
      return entry;
    }
  }

  return entries[entries.length - 1];
}

export function selectWeatherCondition(epoch: number, regionId: string, profile: WeatherProfile): WeatherConditionSet {
  const monthPlan = profile.monthlyTendencies[epochToMonthIndex(epoch)] ?? profile.monthlyTendencies[0];
  const regionHash = hashString(regionId);
  const seed = epoch * 1013 + regionHash * 37 + profile.seedOffset;

  const rarityRoll = seededUnitInterval(seed + 19);
  let bucket = profile.commonConditions;

  if (rarityRoll >= 0.98) {
    bucket = profile.rareConditions;
  } else if (rarityRoll >= 0.77) {
    bucket = profile.uncommonConditions;
  }

  const combined = bucket.map((entry) => {
    const monthWeightBoost = monthPlan.conditionBias[entry.condition] ?? 0;
    return { ...entry, weight: Math.max(1, entry.weight + monthWeightBoost) };
  });

  return chooseByWeight(combined, seed + 211);
}

function epochToMonthIndex(epoch: number): number {
  const yearLengthDays = 368;
  const monthLength = 33;
  const normalizedYearDay = ((epoch % yearLengthDays) + yearLengthDays) % yearLengthDays;
  if (normalizedYearDay >= 363) {
    return 11;
  }
  return Math.floor(normalizedYearDay / monthLength);
}

export function getWeatherForDate(date: AlmanacDate, regionId: string, weatherProfiles: WeatherProfile[]): WeatherResult {
  const profile = weatherProfiles.find((entry) => entry.regionId === regionId) ?? weatherProfiles[0];
  const monthTendency = profile.monthlyTendencies[date.monthIndex] ?? profile.monthlyTendencies[0];
  const selectedCondition = selectWeatherCondition(date.epoch, regionId, profile);

  const seed = date.epoch * 149 + hashString(regionId) * 17 + profile.seedOffset;
  const wind = profile.windBands[Math.floor(seededUnitInterval(seed + 37) * profile.windBands.length)] ?? profile.windBands[0];
  const precipitation =
    profile.precipitationBands[Math.floor(seededUnitInterval(seed + 71) * profile.precipitationBands.length)] ??
    profile.precipitationBands[0];
  const visibility =
    profile.visibilityBands[Math.floor(seededUnitInterval(seed + 131) * profile.visibilityBands.length)] ??
    profile.visibilityBands[0];

  return {
    regionName: profile.regionName,
    temperatureBand: monthTendency.temperatureBand,
    condition: selectedCondition.condition,
    wind,
    precipitation,
    visibility,
    civicNote: selectedCondition.civicNote
  };
}
