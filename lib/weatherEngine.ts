import { moonPhasePosition } from "@/lib/moonEngine";
import type { AlmanacDate, Moon, TidalIntensity, WeatherConditionSet, WeatherProfile, WeatherResult } from "@/types/almanac";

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

function seededIndex(seed: number, length: number): number {
  if (length <= 0) return 0;
  return Math.floor(seededUnitInterval(seed) * length) % length;
}

function chooseByWeight(entries: WeatherConditionSet[], seed: number): { selected: WeatherConditionSet; index: number } {
  const totalWeight = entries.reduce((sum, entry) => sum + entry.weight, 0);
  if (totalWeight <= 0) return { selected: entries[0], index: 0 };
  const threshold = seededUnitInterval(seed) * totalWeight;
  let cumulative = 0;
  for (let index = 0; index < entries.length; index += 1) {
    cumulative += entries[index].weight;
    if (threshold <= cumulative) return { selected: entries[index], index };
  }
  return { selected: entries[entries.length - 1], index: entries.length - 1 };
}

function epochToMonthIndex(epoch: number): number {
  const yearLengthDays = 368;
  const monthLength = 33;
  const normalizedYearDay = ((epoch % yearLengthDays) + yearLengthDays) % yearLengthDays;
  if (normalizedYearDay >= 363) return 11;
  return Math.floor(normalizedYearDay / monthLength);
}

export function getTidalInfluenceForDate(date: AlmanacDate, moons: Moon[]) {
  if (!moons.length) return { tidalIntensity: "low" as TidalIntensity, tidalPhrase: "Baseline harbor cycle." };

  let weightedStrong = 0;
  let stabilizingWeight = 0;
  const strongMoons: string[] = [];

  for (const moon of moons) {
    const phase = moonPhasePosition(date.epoch, moon);
    const weight = moon.tidalWeight ?? 1;
    if (phase.phaseFamily === "new" || phase.phaseFamily === "full") {
      weightedStrong += weight;
      strongMoons.push(moon.name);
    } else if (phase.phaseName === "First Quarter" || phase.phaseName === "Last Quarter") {
      stabilizingWeight += weight;
    }
  }

  const strongCount = strongMoons.length;
  const allAligned = strongCount === moons.length;

  let tidalIntensity: TidalIntensity = "low";
  if (allAligned && weightedStrong >= 6) tidalIntensity = "exceptional";
  else if (strongCount >= 2 || weightedStrong >= 4) tidalIntensity = "strong";
  else if (strongCount === 1 || stabilizingWeight >= 2) tidalIntensity = "moderate";

  const moonLabel = strongMoons.join(" + ") || "No major lunar lock";
  const phraseMap: Record<TidalIntensity, string> = {
    low: `${moonLabel}; harbor rhythm remains regulated.`,
    moderate: `${moonLabel}; measured tide pull across locks and canal mouths.`,
    strong: `${moonLabel}; compounded tidal draw on floodgates and sluice pressure.`,
    exceptional: `${moonLabel}; triple-cycle pressure event with synchronized harbor surge watch.`
  };

  return { tidalIntensity, tidalPhrase: phraseMap[tidalIntensity] };
}

function getDailyVariationNotes(regionId: string): string[] { /* unchanged */
  const shared = [
    "Lamp crews report mild condensation along upper housings.",
    "Bridge wardens mark slick stone along north-facing stairs.",
    "Sluice crews reduce flow by one interval before second watch.",
    "Street stewards rotate canvas awnings to preserve dry lanes.",
    "Canal rung-bells are struck early to warn narrow-walk traffic.",
    "Cobbled plazas receive a sanded pass before midday market."
  ];
  if (regionId === "platinus") return [...shared, "Platinus watchtowers adjust mirrored shutters for glare control.", "Upper-vault couriers reroute through covered spans at first bell."];
  if (regionId === "meridex") return [...shared, "Meridex quaymasters hold third-horn docking until spray abates.", "Harbor chains are tensioned one notch ahead of evening patrol."];
  return [...shared, "Depth lanterns are trimmed low to avoid fog bloom near vents.", "Shadowmere gate clerks issue caution chalk along steep cutways."];
}

export function getWeatherForDate(date: AlmanacDate, regionId: string, weatherProfiles: WeatherProfile[], moons: Moon[] = []): WeatherResult {
  const profile = weatherProfiles.find((entry) => entry.regionId === regionId) ?? weatherProfiles[0];
  const monthIndex = date.monthIndex ?? epochToMonthIndex(date.epoch);
  const monthTendency = profile.monthlyTendencies[monthIndex] ?? profile.monthlyTendencies[0];
  const regionHash = hashString(regionId);
  const baseSeed = normalizeSeed(date.epoch * 92821 + regionHash * 6899 + monthIndex * 1297 + profile.seedOffset * 97 + 131);

  const tidal = getTidalInfluenceForDate(date, moons);

  const rarityRoll = seededUnitInterval(baseSeed + 101);
  let conditionBucket = profile.commonConditions;
  if (rarityRoll >= 0.975) conditionBucket = profile.rareConditions;
  else if (rarityRoll >= 0.72) conditionBucket = profile.uncommonConditions;

  const weightedConditions = conditionBucket.map((entry) => {
    const monthWeightBoost = monthTendency.conditionBias[entry.condition] ?? 0;
    let tidalBoost = 0;
    if (profile.regionId === "platinus") {
      const strongWeather = ["Canal wind shear", "Grand lock pressure fog", "Blue-white river mist"];
      if (tidal.tidalIntensity === "strong" && strongWeather.includes(entry.condition)) tidalBoost = 3;
      if (tidal.tidalIntensity === "exceptional" && entry.condition === "Grand lock pressure fog") tidalBoost = 6;
    }
    return { ...entry, weight: Math.max(1, entry.weight + monthWeightBoost + tidalBoost) };
  });

  const conditionPick = chooseByWeight(weightedConditions, baseSeed + 307);
  const windIndex = seededIndex(baseSeed + 907, profile.windBands.length);
  const precipitationIndex = seededIndex(baseSeed + 1303, profile.precipitationBands.length);
  const visibilityIndex = seededIndex(baseSeed + 1777, profile.visibilityBands.length);
  const infrastructureIndex = seededIndex(baseSeed + 2339, profile.infrastructureNotes.length);
  const dailyVariationNotes = getDailyVariationNotes(profile.regionId);
  const variationIndex = seededIndex(baseSeed + 3209, dailyVariationNotes.length);

  const stellarByClarity = [
    "Blue-white glare over upper stone",
    "Cool spectral haze",
    "Hard-shadow civic clear",
    "High-altitude white cloud glare",
    "Metallic morning inversion",
    "Pale sunbreak over the waterworks"
  ];

  const weatherIndex = (conditionPick.index + 1) * 10000 + (windIndex + 1) * 1000 + (precipitationIndex + 1) * 100 + (visibilityIndex + 1) * 10 + (variationIndex + 1);

  let civicNote = profile.infrastructureNotes[infrastructureIndex] ?? conditionPick.selected.civicNote;
  if (profile.regionId === "platinus") {
    const tidalCivic: Record<TidalIntensity, string> = {
      low: "Ordinary civic overcast or river mist under regulated harbor pacing.",
      moderate: "Harbor mist forms structured fog lanes with measured canal shear.",
      strong: "Tide-driven river fog and floodgate strain elevate harbor pressure checks.",
      exceptional: "Triple-tide pressure fog triggers synchronized floodgate restrictions and surge warnings."
    };
    civicNote = tidalCivic[tidal.tidalIntensity];
  }
  if (profile.regionId === "meridex" && (tidal.tidalIntensity === "strong" || tidal.tidalIntensity === "exceptional")) {
    civicNote = "Sluice pressure rises through regulator fog; intermittent canal backflow cautions issued.";
  }
  if (profile.regionId === "shadowmere-depths" && tidal.tidalIntensity !== "low") {
    civicNote = "Drainage seep thickens enclosed damp with low lamp haze near lower cuts.";
  }

  const stellarEffect =
    profile.regionId === "platinus"
      ? conditionPick.selected.condition.includes("overcast")
        ? stellarByClarity[seededIndex(baseSeed + 4403, 2)]
        : stellarByClarity[seededIndex(baseSeed + 4403, stellarByClarity.length)]
      : undefined;

  return {
    dateEpoch: date.epoch,
    regionName: profile.regionName,
    weatherCode: `${profile.regionId.toUpperCase()}-${date.epoch}-${weatherIndex}`,
    weatherIndex,
    temperatureBand: monthTendency.temperatureBand,
    condition: conditionPick.selected.condition,
    wind: profile.windBands[windIndex] ?? profile.windBands[0],
    precipitation: profile.precipitationBands[precipitationIndex] ?? profile.precipitationBands[0],
    visibility: profile.visibilityBands[visibilityIndex] ?? profile.visibilityBands[0],
    civicNote,
    dailyVariationNote: dailyVariationNotes[variationIndex],
    tidalIntensity: tidal.tidalIntensity,
    tidalPhrase: tidal.tidalPhrase,
    stellarEffect
  };
}
