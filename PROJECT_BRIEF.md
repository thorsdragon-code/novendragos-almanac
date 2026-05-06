# Novendragos Almanac

Novendragos Almanac is a browser-based companion app for tracking the in-world calendar, moon phases, seasons, regional weather, public festivals, GM-only events, and short atmospheric daily descriptions.

## MVP Scope

The first version should include:

- Current Novendragos date
- Region selector
- Moon phase tracker for Vaeros, Kirmia, and Talas
- Season display
- Public event display
- GM-only event display behind a toggle
- Advance One Day button
- Reset Date button

## Technical Direction

Use Next.js, TypeScript, and simple local JSON data.

Core calendar, moon, season, and event calculations must be deterministic code. GPT should only be used later for descriptive almanac prose, not for date or moon math.
