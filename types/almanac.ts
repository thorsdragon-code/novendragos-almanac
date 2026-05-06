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
};
