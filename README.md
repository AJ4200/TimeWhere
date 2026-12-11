# TimeWhere

A calmer, atmospheric way to understand one moment in many places.

TimeWhere is a Next.js App Router experience for checking world time, building
a personal clock board, and comparing possible meeting times without juggling
tabs or doing timezone math.

## What it does

- Detects the user's local IANA timezone
- Searches browser-supported IANA timezones plus friendly city aliases
- Keeps up to six places on a personal world-clock board
- Shows live, hourly, and seven-day weather forecasts for every saved place
- Keeps Time Bridge shifts synchronized with the corresponding forecast hour
- Scores a 24-hour overlap radar to find the strongest shared working window
- Slides the shared moment up to twelve hours backward or forward
- Exports the current moment as a branded 1200×675 PNG
- Includes accessible EULA, privacy, cookie-storage, and accessibility policies
- Switches between 12-hour and 24-hour time
- Persists the selected place, clock format, and board in local storage
- Shares a direct link to any valid timezone
- Changes its atmosphere between day, dusk, and night
- Offers an installable web-app manifest and home-screen identity
- Makes the sky, icons, and effects react to local weather conditions
- Stores clearly labeled prototype feedback locally on the device

## Time, image, and weather data

Time calculations use the browser's `Intl.DateTimeFormat` implementation and
its supported IANA timezone rules. The animated sky is rendered entirely with
CSS and local fonts. Weather uses Open-Meteo without an API key; common place
coordinates are bundled locally and less common timezones are geocoded on demand.

## Stack

- Next.js 16 App Router
- React 19
- TypeScript 7
- Browser Intl APIs
- Plain CSS with responsive and reduced-motion states

## Development

Use Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

Additional commands:

```bash
npm run build
npm run start
npm run typecheck
```

## Data and privacy

The app has no application backend. Clock preferences and prototype field notes
use browser local storage under `timewhere:*` keys. Weather requests send a
place name or coordinates to Open-Meteo without an account or app-provided
identifier. Sharing creates a URL containing only the selected IANA timezone.

The field-note quotes in the interface are intentionally marked as simulated
prototype feedback rather than real customer testimonials.

## Project structure

```text
src/
  app/          App Router entry points and installable metadata
  components/   Interactive experience and local feedback form
  data/         Curated places and friendly aliases
  lib/          Framework-agnostic timezone formatting
  styles/       Responsive visual system and adaptive atmosphere
public/fonts/   Self-hosted typefaces
```
