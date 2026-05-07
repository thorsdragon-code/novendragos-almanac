export type Month = { index: number; name: string; days: number };
export type Moon = { name: string; cycleDays: number; phaseShift: number; color: string; shadowColor: string };
export type Era = { index: number; name: string; startDate: { epoch: number } };
export type EventVisibility = "public" | "gm";
export type FixedEvent = {
  name: string;
  type: "fixed";
  monthIndex: number;
  day: number;
  visibility: EventVisibility;
  year?: number;
};
export type Region = { id: string; name: string; climateProfile: string };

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
  events: FixedEvent[];
  regions: Region[];
  weatherProfiles: WeatherProfile[];
};
