import { advanceOneDay, almanacData, dayOfYear } from "@/lib/calendarEngine";
import { getMoonPhasesForDate } from "@/lib/moonEngine";
import type { AlmanacDate, AlmanacEvent, EventRecurrence, Region, WeatherResult } from "@/types/almanac";

const WAXING_VISIBLE_PHASES = new Set(["Waxing Crescent", "First Quarter", "Waxing Gibbous"]);
const PHASE_INTENSITY = {"buildup-3":"low","buildup-2":"moderate","buildup-1":"high","active":"full","winddown-1":"high","winddown-2":"moderate","winddown-3":"low","none":"low"} as const;

type ImpactType = "market"|"publicMood"|"temple"|"brotherhood"|"wardenship"|"travel"|"skyship"|"rumor"|"weather"|"adventureHook";

const EFFECT_TO_IMPACT: Record<string, ImpactType> = {
  markets: "market", "public mood": "publicMood", "temple activity": "temple", "brotherhood presence": "brotherhood", wardenship: "wardenship", rumors: "rumor", travel: "travel", weather: "weather", "skyship traffic": "skyship", "adventure hooks": "adventureHook"
};

const PHASE_LABEL: Record<string, string> = {"buildup-3":"Preparations begin","buildup-2":"Preparations increase","buildup-1":"Final preparations","active":"Active observance","winddown-1":"Immediate aftermath","winddown-2":"Lingering effects","winddown-3":"Final residue"};

const BANK: Record<ImpactType, string[]> = {
  market:["Licensed stalls extend witness hours through second watch.","Market magistrates increase seal checks near public storehouses.","Grain factors and river brokers report heavy public traffic."],
  publicMood:["Civic notices emphasize order, witness conduct, and public courtesy.","Petitions and grievances carry a sharper public tone through market courts.","Crowds gather in good order as district clerks post updated notices."],
  temple:["Temple courts receive petitions under public seal.","Shrines remain open past dusk bell under Brotherhood watch.","Offerings are recorded by witness clerks before market close."],
  brotherhood:["Brotherhood patrols remain visible at bridge crossings.","Public patrols increase around court approaches and licensed market stairs.","Bridge markets report orderly inspection lines."],
  wardenship:["Wardenship crews maintain posted watch near regulator housings.","Sluice crews report stable pressure with no closure orders.","Lower works remain under routine inspection."],
  travel:["Travelers should allow additional time at gates and bridge crossings.","Witnessed routes remain advised after dusk.","Road parties are advised to secure fittings and keep papers ready."],
  skyship:["Skyship offices post staggered departure windows during civic surges.","Dock clerks require fittings checks before ascent clearance.","Upper moorings report controlled queueing under witness notice."],
  rumor:["Public rumor turns quickly around old debts, temple petitions, and market grievances.","Whispered claims move through lower bridge courts before official notices can answer them.","Magistrates warn against unsealed reports and counterfeit notices."],
  weather:["Skyship departures may stagger under glare, wind, or tide advisories.","Public notices warn that weather and crowding may slow upper approaches.","Bridge wardens advise caution where stone remains slick."],
  adventureHook:["A small sealed request seeks discreet hands for civic errands.","A licensed factor quietly offers coin for witnesses willing to travel.","An overlooked petition hints at a larger civic dispute. "]
};

const OVERRIDES: Record<string, Partial<Record<ImpactType, string>>> = {
  "new-years-day": { market: "Oath renewals and license re-seals keep market clerks busy through second watch.", publicMood: "Public mood trends optimistic as civic oaths are renewed in open court.", temple: "Temple attendants inspect household lamps and blessing marks before dusk bell." },
  "dedication-day": { temple: "Renewed service proceeds beneath Midasaura's order at district shrines.", brotherhood: "Brotherhood lines hold steady at bridge crossings and court approaches." },
  "high-sun-mark": { weather: "Blue-white glare and rising heat prompt posted caution through upper approaches.", travel: "Ascent-road advisories recommend shade cloth, water, and staggered departure.", skyship: "Skyship crews inspect air-dragocite fittings before receiving departure seal." },
  "the-closing": { market: "Ledgers close under witness seal and disputed tallies queue for clerk review.", travel: "Gate papers and petition lanes move slower under Closing review.", publicMood: "Public mood turns solemn as reckonings and settlements are posted." },
  "platinus-flicker": { wardenship: "Wardenship crews identify a three-heartbeat failure in lower dragocite regulation. Public notices describe only a civic irregularity.", brotherhood: "Brotherhood escorts hold restricted approaches near lower works.", rumor: "Unsealed talk of a lower-works irregularity outruns official bulletins.", adventureHook: "A sealed warden brief seeks discreet hands to recover missing regulator logs." }
};

function pick(seed: number, arr: string[]) { return arr[Math.abs(seed) % arr.length]; }
function normalize(effect: string){ return effect.trim().toLowerCase(); }

function eventActiveWindow(event: AlmanacEvent, year:number): {start:number;end:number}|null { const rec=event.recurrence; if(rec.kind==="fixed"||rec.kind==="fixed-date") {const d=dayOfYear(rec.monthIndex,rec.day); return {start:d,end:d};} if(rec.kind==="date-range"){return {start:dayOfYear(rec.start.monthIndex,rec.start.day),end:dayOfYear(rec.end.monthIndex,rec.end.day)};} if(rec.kind==="date-specific"){if(rec.year!==year)return null; const d=dayOfYear(rec.monthIndex,rec.day); return {start:d,end:d};} if(rec.kind==="week-based"){ const m=almanacData.calendar.months[rec.monthIndex]; let c=0; for(let day=1;day<=m.days;day++){ const epoch=year*almanacData.calendar.yearLengthDays+dayOfYear(rec.monthIndex,day)-1; if(almanacData.calendar.weekdays[epoch%almanacData.calendar.weekdays.length]===rec.weekday){c+=1;if(c===rec.ordinal)return {start:dayOfYear(rec.monthIndex,day),end:dayOfYear(rec.monthIndex,day)};}} return null;} if(rec.kind==="moon-based"){ const m=almanacData.calendar.months[rec.monthIndex]; for(let day=1;day<=m.days;day++){ const epoch=year*almanacData.calendar.yearLengthDays+dayOfYear(rec.monthIndex,day)-1; const all=getMoonPhasesForDate(epoch,almanacData.moons).every((p)=>WAXING_VISIBLE_PHASES.has(p.phaseName)); if(all) return {start:dayOfYear(rec.monthIndex,day),end:dayOfYear(rec.monthIndex,day)};} } return null; }

function phaseFor(date: AlmanacDate, event: AlmanacEvent, gmEnabled:boolean){ const w=eventActiveWindow(event,date.year); if(!w) return {phase:"none",daysFromEvent:999}; const curr=dayOfYear(date.monthIndex,date.day); const before = curr - w.start; const after = curr - w.end; const allowForeshadow = gmEnabled || event.id !== "platinus-flicker";
 if(curr>=w.start && curr<=w.end) return {phase:"active",daysFromEvent:0}; if(before>=-3 && before<=-1 && allowForeshadow) return {phase:(`buildup-${Math.abs(before)}`) as const,daysFromEvent:before}; if(after>=1&&after<=3) return {phase:(`winddown-${after}`) as const,daysFromEvent:after}; return {phase:"none",daysFromEvent:999}; }

export function getEventImpactsForDate({date,events,weather,region,gmEnabled}:{date:AlmanacDate;events:AlmanacEvent[];weather:WeatherResult;region:Region;gmEnabled:boolean;}) {
  const result:any={marketImpact:null,publicMoodImpact:null,templeImpact:null,brotherhoodImpact:null,wardenshipImpact:null,travelImpact:null,skyshipImpact:null,rumorImpact:null,weatherImpact:null,adventureHookImpact:null,combinedAdvisory:"",tags:[],phase:"none",daysFromEvent:null,eventName:null,intensity:"low"};
  const ranked = events.map((e)=>({e,p:phaseFor(date,e,gmEnabled)})).filter((x)=>x.p.phase!=="none" && (gmEnabled || !x.e.gmEvent));
  if (!ranked.length) return result;
  ranked.sort((a,b)=>(a.p.phase==="active"?-1:0)-(b.p.phase==="active"?-1:0));
  const top=ranked[0];
  result.phase=top.p.phase; result.daysFromEvent=top.p.daysFromEvent; result.eventName=top.e.name; result.intensity=PHASE_INTENSITY[top.p.phase as keyof typeof PHASE_INTENSITY];
  const impacts = new Set<ImpactType>();
  for (const eff of top.e.tableEffects){ const key=EFFECT_TO_IMPACT[normalize(eff)]; if(key) impacts.add(key); }
  if (top.e.gmEvent && !gmEnabled) return result;
  for (const impactType of impacts){ if (impactType==="adventureHook" && !gmEnabled) continue; const override=OVERRIDES[top.e.id]?.[impactType]; const phrase = override ?? pick(date.epoch + top.e.id.length + region.id.length + weather.weatherIndex + (gmEnabled?13:0), BANK[impactType]); const toned = top.p.phase==="active" ? phrase : `${PHASE_LABEL[top.p.phase]} for ${top.e.name}.`; result[`${impactType}Impact`]=toned; if(!result.tags.includes(impactType)) result.tags.push(impactType); }
  result.combinedAdvisory = top.p.phase==="active" ? `${top.e.name} is active. ${Array.from(impacts).slice(0,2).map((k)=>result[`${k}Impact`]).filter(Boolean).join(" ")}` : `${PHASE_LABEL[top.p.phase]} for ${top.e.name}.`;
  return result;
}
