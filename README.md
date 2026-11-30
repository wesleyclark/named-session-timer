# Named Session Timer

![CI](https://github.com/wesleyclark/named-session-timer/actions/workflows/ci.yml/badge.svg)

A named session minimal desktop timer for focused work with CSV/JSON export. Name a session ("Love Story - Winston and Jasper",
"Wheelock's Latin 7th Edition"), run it, jot notes, and see how much time you have
actually spent, by date and in total. Paused time is never counted.

![Timer](docs/screenshots/timer.png)

## Features

- Named sessions with a duration set in hours, minutes and seconds
- Pause and resume; only focused time is recorded
- Notes on each session
- History by date, with per-name totals (for example `1h 2m 30s`)
- CSV and JSON export
- System tray icon with status, Start/Pause/Resume and Stop and save
- Closing the window while a session is active hides it to the tray
- Everything stays on your machine. There is no account and no network access.

![History](docs/screenshots/history.png)

## Install

Download the latest installer from the
[Releases page](https://github.com/wesleyclark/named-session-timer/releases).

| Platform                     | File         | Notes                                                                          |
| ---------------------------- | ------------ | ------------------------------------------------------------------------------ |
| Linux (Debian, Ubuntu, Mint) | `.deb`       | `sudo apt install ./named-session-timer_*.deb`                                 |
| Linux (other)                | `.AppImage`  | `chmod +x` and run; may need FUSE 2                                            |
| Windows                      | `-setup.exe` | Unsigned: on the SmartScreen warning, click **More info**, then **Run anyway** |
| macOS (Apple Silicon)        | `.dmg`       | Unsigned: right-click, then Open, on first launch                              |

Developed and tested on Linux Mint. The Windows installer has been tested on Windows. The macOS build comes from CI and has not been tested on macOS.

## Your data

Sessions are stored in a local SQLite database, `named-session-timer-sessions.db`,
in the app's per-user data folder. Time is stored as whole seconds. Use the
export buttons on the History tab to back up or analyze your data.

CSV exports include raw seconds plus a readable `actualHms` column, a UTF-8
byte-order mark so spreadsheets read the encoding correctly, and protection
against spreadsheet formula injection (a note starting with `=` is exported
as text). JSON exports include a version, export timestamp and session count.

## Development

Requires Node.js 24.

```bash
npm install
npm run dev          # run with hot reload
npm run test         # unit tests
npm run typecheck
npm run lint
npm run build:linux  # or build:win, build:mac
```

Dev runs use a separate database from the installed app, so testing never
touches real data. Icons are generated from `assets/*.svg` with
`npm run icons` (requires `librsvg2-bin`).

## Tech

Electron, TypeScript, React and Vite (electron-vite), SQLite via
better-sqlite3, Vitest, and electron-builder. GitHub Actions runs lint,
typecheck and tests on each push, and builds Windows, Linux and macOS
installers when a version tag is pushed.

- `src/main`: Electron main process (database, IPC, export, tray)
- `src/preload`: typed, minimal API bridge to the renderer
- `src/renderer`: React UI and timer logic
- `src/shared`: types shared across processes

![Tray menu](docs/screenshots/tray.png)

## License

[MIT](LICENSE)
