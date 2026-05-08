export type Month = { index: number; name: string; days: number };

export type Moon = {
  name: string;
  cycleDays: number;
  phaseShift: number;
  color: string;
  shadowColor: string;
  relativeSize?: "large" | "medium" | "small" | string;
  tidalWeight?: number;
  tidalStyle?: string;
};

export type Era = { index: number; name: string; startDate: { epoch: number } };

export type EventVisibility = "public" | "private" | "conditional" | "rumor";
export type EventCategory =
  | "Civic"
  | "Religious"
  | "Agricultural"
  | "Celestial"
  | "Military"
  | "Market"
  | "Regional"
  | "GM Event"
  | "Crisis / Adventure";

export type EventRecurrence =
  | { kind: "fixed-date"; monthIndex: number; day: number }
  | { kind: "fixed"; monthIndex: number; day: number }
  | { kind: "date-range"; start: { monthIndex: number; day: number }; end: { monthIndex: number; day: number } }
  | { kind: "week-based"; monthIndex: number; weekday: string; ordinal: number }
  | { kind: "moon-based"; monthIndex: number; rule: "first-all-waxing-visible" }
  | { kind: "date-specific"; year: number; monthIndex: number; day: number };

export type AlmanacEvent = {
  id: string;
  name: string;
  formerName?: string;
  decision: string;
  primaryCategory: EventCategory;
  secondaryCategories: EventCategory[];
  visibility: EventVisibility;
  gmEvent: boolean;
  recurrence: EventRecurrence;
  tableEffects: string[];
  almanacNote: string;
  gmNote?: string;
  triggered?: boolean;
  status: "canon" | "pending-canon";
};


export type EventImpactPhase = "buildup-3" | "buildup-2" | "buildup-1" | "active" | "winddown-1" | "winddown-2" | "winddown-3" | "none";
export type EventImpactIntensity = "low" | "moderate" | "high" | "full";

export type EventImpactResult = {
  phase: EventImpactPhase;
  daysFromEvent: number | null;
  eventName: string | null;
  intensity: EventImpactIntensity;
  marketImpact: string | null;
  publicMoodImpact: string | null;
  templeImpact: string | null;
  brotherhoodImpact: string | null;
  wardenshipImpact: string | null;
  travelImpact: string | null;
  skyshipImpact: string | null;
  rumorImpact: string | null;
  weatherImpact: string | null;
  adventureHookImpact: string | null;
  combinedAdvisory: string;
  tags: string[];
};
export type Region = {
  id: string;
  name: string;
  climateProfile: string;
  climateZone?: string;
  waterInfluence?: string;
  stellarInfluence?: string;
  tidalInfluence?: string;
  terrainInfluence?: string;
};

export type AlmanacDate = {
  year: number;
  monthIndex: number;
  day: number;
  epoch: number;
  hour: number;
  minute: number;
};

export type WeatherConditionSet = {
  condition: string;
  weight: number;
  civicNote: string;
};

export type WeatherMonthlyTendency = {
  monthIndex: number;
  temperatureBand: string;
  conditionBias: Record<string, number | undefined>;
};

export type WeatherProfile = {
  regionId: string;
  regionName: string;
  seedOffset: number;
  monthlyTendencies: WeatherMonthlyTendency[];
  commonConditions: WeatherConditionSet[];
  uncommonConditions: WeatherConditionSet[];
  rareConditions: WeatherConditionSet[];
  windBands: string[];
  precipitationBands: string[];
  visibilityBands: string[];
  infrastructureNotes: string[];
};

export type TidalIntensity = "low" | "moderate" | "strong" | "exceptional";

export type WeatherResult = {
  dateEpoch: number;
  regionName: string;
  weatherCode: string;
  weatherIndex: number;
  temperatureBand: string;
  condition: string;
  wind: string;
  precipitation: string;
  visibility: string;
  civicNote: string;
  dailyVariationNote: string;
  tidalIntensity?: TidalIntensity;
  tidalPhrase?: string;
  stellarEffect?: string;
};


export type PlatinusRouteClass = {
  route: string;
  baseline: string;
  note?: string;
};

export type PlatinusTransit = {
  districts: string[];
  transitNodes: string[];
  travelModes: string[];
  routeClasses: PlatinusRouteClass[];
  delayModifiers: string[];
  accessModifiers: string[];
};

export type AlmanacData = {
  calendar: {
    yearLengthDays: number;
    weekdays: string[];
    months: Month[];
  };
  moons: Moon[];
  eras: Era[];
  currentDate: AlmanacDate;
  events: AlmanacEvent[];
  regions: Region[];
  weatherProfiles: WeatherProfile[];
  platinusTransit?: PlatinusTransit;
};
