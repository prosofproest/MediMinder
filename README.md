# MediMinder - Medicine Reminder App

A mobile-first medicine reminder app with its own backend and database. **No login, no accounts.**
Install it on your phone's home screen like a normal app (PWA).

## Features
- Today screen with progress ring, dose cards, "Mark taken / Skip / Undo"
- Add, edit, pause and delete medicines (tablet, capsule, syrup, injection, drops, other)
- Multiple reminder times per day, choose weekdays, start and end dates
- Reminder alarm inside the app + push notifications when the app is closed
- Stock counter with low-stock warning
- History: 7-day chart, streak, adherence %, day-by-day log
- Light / Dark / System theme, smooth animations, works offline for the UI
- Download all your data as JSON

## Tech stack
| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, vanilla JavaScript (no build step), PWA (manifest + service worker) |
| Backend | Node.js + Express (REST API) |
| Database | SQLite (better-sqlite3), file created automatically in `data/` |
| Reminders | `web-push` (VAPID keys auto-generated) + background scheduler |

## Run it
Requires **Node.js 20 or newer**.

```bash
npm install
npm start
```
or double-click `start.bat` (Windows) / run `./start.sh` (macOS, Linux).

Open http://localhost:3000. The terminal also prints a "On your phone" address (same Wi-Fi).

## Use it on your phone
1. Phone and computer on the same Wi-Fi, open the "On your phone" address in Chrome (Android) or Safari (iPhone).
2. The app works right away, and reminders pop up inside the app while it is open.
3. **For notifications when the app is closed, phones require HTTPS.** Pick one:
   - Quick test: `npx cloudflared tunnel --url http://localhost:3000` (gives an https:// link), or `npx ngrok http 3000`.
   - Permanent: deploy to any Node host (Render, Railway, Fly.io, a VPS). Attach a persistent disk and set `DATA_DIR` to it so the database survives restarts.
4. Open the HTTPS link, then Settings > Turn on notifications.
5. Install it: Chrome menu > "Install app" / "Add to Home screen" (iPhone: Share > Add to Home Screen, required for notifications on iOS 16.4+).

## Settings (environment variables, all optional)
| Variable | Default | Purpose |
|---|---|---|
| `PORT` | 3000 | Server port |
| `DATA_DIR` | `./data` | Where `medicine.db` is stored |
| `VAPID_SUBJECT` | `mailto:reminder@example.com` | Contact address sent to push services |

## Project structure
```
server.js              Express server + REST API routes
src/db.js              SQLite schema, validation, dose logic, stats
src/push.js            Push notifications + reminder scheduler
public/index.html      App shell and navigation
public/css/styles.css  Theme, layout, animations
public/js/app.js       All screens, forms, alarm, push registration
public/sw.js           Service worker (offline shell, push, notification actions)
public/manifest.webmanifest, public/icons/   Installable app files
scripts/verify.js      Checks all files are present (npm run verify)
```

## API (all JSON)
`GET/POST /api/medicines` · `PUT/DELETE /api/medicines/:id` · `PATCH /api/medicines/:id/active`
`GET /api/today?date=YYYY-MM-DD` · `POST /api/doses` · `GET /api/stats?date=` · `GET /api/history?end=&days=`
`GET/PUT /api/settings` · `GET /api/push/key` · `POST /api/push/subscribe|unsubscribe|test` · `GET /api/export`

## Troubleshooting
- **`npm install` fails on better-sqlite3**: use Node 20 or 22 (LTS). On Linux without internet access to prebuilt binaries you need `build-essential` and `python3`.
- **Port already in use**: `PORT=3001 npm start` (Windows PowerShell: `$env:PORT=3001; npm start`).
- **No notification on phone**: you must use an HTTPS link and press "Turn on notifications" in Settings.
- Reminders use the time zone of the device that last opened the app.

This app helps you remember doses. It is not medical advice.
