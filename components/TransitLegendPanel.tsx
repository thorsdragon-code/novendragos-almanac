import { almanacData } from "@/lib/calendarEngine";

const transit = almanacData.platinusTransit;

export function TransitLegendPanel() {
  if (!transit) return null;

  return (
    <section className="panel">
      <h2>Platinus Transit Legend</h2>
      <p>
        Platinus movement is shaped by verticality, bridges, lifts, stair cuts, canals, patrol routes, and controlled thresholds.
      </p>
      <h3>Districts (scene destinations)</h3>
      <ul>{transit.districts.map((d) => <li key={d}>{d}</li>)}</ul>
      <h3>Transit Nodes (controlled chokepoints and passages)</h3>
      <ul>{transit.transitNodes.map((n) => <li key={n}>{n}</li>)}</ul>
      <h3>Baseline Route Classes</h3>
      <ul>{transit.routeClasses.map((r) => <li key={r.route}><strong>{r.route}:</strong> {r.baseline}{r.note ? ` — ${r.note}` : ""}</li>)}</ul>
      <h3>Travel Modes</h3>
      <ul>{transit.travelModes.map((mode) => <li key={mode}>{mode}</li>)}</ul>
      <h3>Delay Modifiers</h3>
      <ul>{transit.delayModifiers.map((m) => <li key={m}>{m}</li>)}</ul>
      <h3>Access Modifiers</h3>
      <ul>{transit.accessModifiers.map((m) => <li key={m}>{m}</li>)}</ul>
    </section>
  );
}
