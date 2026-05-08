import { almanacData } from "@/lib/calendarEngine";
import type { AlmanacDate } from "@/types/almanac";
import type { SessionBriefMode } from "@/lib/sessionBriefEngine";

export const CAMPAIGN_STATE_KEY = "novendragos.campaignState.v1";
export type UpcomingRangeKey = "30" | "60" | "month";
export type NewsDensity = "brief" | "standard" | "full";
export type ViewMode = "gm" | "player";

export type CampaignState = {
  date: AlmanacDate;
  selectedRegionId: string;
  gmEnabled: boolean;
  viewMode: ViewMode;
  sessionBriefMode?: SessionBriefMode;
  upcomingRangeKey?: UpcomingRangeKey;
  triggeredEventIds: string[];
  newsDensity?: NewsDensity;
};

function isValidDate(value: unknown): value is AlmanacDate {
  if (!value || typeof value !== "object") return false;
  const d = value as Record<string, unknown>;
  return ["year", "monthIndex", "day", "epoch", "hour", "minute"].every((k) => typeof d[k] === "number");
}

export function defaultCampaignState(): CampaignState {
  return {
    date: { ...almanacData.currentDate },
    selectedRegionId: almanacData.regions.find((r) => r.id === "platinus")?.id ?? almanacData.regions[0]?.id ?? "",
    gmEnabled: false,
    viewMode: "gm",
    sessionBriefMode: "compact",
    upcomingRangeKey: "30",
    triggeredEventIds: [],
    newsDensity: "standard"
  };
}

export function loadCampaignState(): CampaignState | null {
  try {
    const raw = localStorage.getItem(CAMPAIGN_STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CampaignState>;
    if (!isValidDate(parsed.date)) return null;

    return {
      ...defaultCampaignState(),
      date: parsed.date,
      selectedRegionId: typeof parsed.selectedRegionId === "string" ? parsed.selectedRegionId : defaultCampaignState().selectedRegionId,
      gmEnabled: typeof parsed.gmEnabled === "boolean" ? parsed.gmEnabled : false,
      viewMode: parsed.viewMode === "player" ? "player" : "gm",
      sessionBriefMode: parsed.sessionBriefMode === "full" ? "full" : "compact",
      upcomingRangeKey: parsed.upcomingRangeKey === "60" || parsed.upcomingRangeKey === "month" ? parsed.upcomingRangeKey : "30",
      triggeredEventIds: Array.isArray(parsed.triggeredEventIds) ? parsed.triggeredEventIds.filter((id) => typeof id === "string") : [],
      newsDensity: parsed.newsDensity === "brief" || parsed.newsDensity === "full" ? parsed.newsDensity : "standard"
    };
  } catch {
    return null;
  }
}

export function saveCampaignState(state: CampaignState): void {
  localStorage.setItem(CAMPAIGN_STATE_KEY, JSON.stringify(state));
}

export function clearCampaignState(): void {
  localStorage.removeItem(CAMPAIGN_STATE_KEY);
}
