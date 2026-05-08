# novendragos-almanac

Browser-based calendar, moon phase, weather, festival, news, and session companion app for Novendragos.

## Local development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open `http://localhost:3000`.

## PWA install support

The app ships with a web app manifest and service worker foundation for installable browser support.

- In Chromium-based browsers, use the **Install app** option in the address bar menu.
- On iOS Safari, use **Share → Add to Home Screen**.

## State and storage

Campaign state is stored locally in your browser with `localStorage`.
No server-side database is required at this stage.
