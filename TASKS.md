# Tasks

Status: `[ ]` open, `[~]` in progress, `[x]` done.

| #   | Status | Task                                                                                                         |
| --- | ------ | ------------------------------------------------------------------------------------------------------------ |
| 1   | [x]    | Make the UI completely responsive (phone, tablet portrait/landscape, desktop; no overflow, board always fits) |
| 2   | [x]    | Make the player points area smaller                                                                          |
| 3   | [x]    | Move Undo and Miss buttons to the bottom of the player points area                                           |
| 4   | [x]    | Dartboard keeps a minimum size so small segments stay touchable                                              |
| 5   | [x]    | Game history (all thrown darts/actions) behind a small icon button next to Undo/Miss; drop the current-player / last-result text above the board |
| 6   | [x]    | Move the three-throw value display from the top right into the player card; keep it until that player's next move |
| 7   | [x]    | Show a list of possible checkout paths when a player is in range                                             |
| 8   | [x]    | Add sets to game setup (set/leg modes like the PDC World Championship)                                        |
| 9   | [x]    | TV-style match overview graphic under the players, reflecting the game setup (e.g. first to 3 sets, 3 legs per set) |
| 10  | [x]    | Optional deciding-set tie-break (two clear legs, sudden death at 5-5) like the PDC World Championship        |
| 11  | [x]    | "ONE HUNDRED AND EIGHTY!" celebration animation when a player hits a 180                                    |
| 12  | [x]    | Sound on/off toggle and voice packs: play the 180 call with the 180 animation (no pack bundled, see #12)                       |
| 13  | [x]    | Use the project name in the app instead of plain Darts                                                  |
| 14  | [x]    | Make the double and triple rings bigger so they are easier to tap                                              |
| 15  | [x]    | Make the bullseye (single and double bull) bigger                                                              |
| 16  | [x]    | Permanent players: saved player profiles, pick them in setup, link matches to them                              |
| 17  | [x]    | Player stats: matches, wins, notable visits (180 / 140+ / 100+), averages, sortable Players overview             |
| 18  | [x]    | Theming: dark (existing) and light theme, switch in the header, remembered per device                         |
| 19  | [x]    | Cancel a running game early (discard, nothing saved)                                                           |
| 20  | [x]    | Landing page: click the logo/wordmark to open it; also the start page when no game is running           |
| 21  | [x]    | Ocean theme: dark ocean blue with purple accents                                                               |
| 22  | [x]    | "Go to home screen" button on the end card of a finished game                                                  |
| 23  | [ ]    | Live scorecard for other devices: host shows a QR code, phones join with a unique name and follow the running game live (read-only) |
| 24  | [ ]    | Spike: players score their own throws on their own phone (turn gating, undo rules, host override)              |
| 25  | [ ]    | Multi-device hardening: Traefik/SSE behaviour, rate limits, idle expiry, docs for public and self-hosted use    |
| 26  | [x]    | AGPL source link in the app (section 13): "Source code" and "License" links plus a non-affiliation notice, one place to configure the URLs |
| 27  | [x]    | Burger menu (History, Players, Settings) and a Settings view: theme, sound and volume, custom voices with uploads |
| 28  | [x]    | Show the total of each player's latest visit next to its darts (x01 scored points or BUST, cricket points) |
| 29  | [x]    | Advanced player stats page (heatmap, doubles radar, leg curve, ranges, takeaways); 1-player games count as training |

## Details

### 1. Responsive UI

Acceptance:

- Game view fits the viewport without page scroll on phone portrait (360x740), phone landscape (740x360), tablet portrait (820x1180), tablet landscape (1180x820) and desktop (1920x1080).
- Dartboard is always fully visible and stays square; touch targets at least 44px.
- Scoreboard stays readable with up to 8 players (scrolls inside its own area).
- Setup and History views usable at 360px width (no horizontal page scroll).
- Winner dialog fits small screens.

### 2. Smaller player points area

- Reduce the height/font footprint of the scoreboard so the board gets more room.
- Must still be readable with up to 8 players (see #1).

### 3. Undo and Miss at the bottom of the player points area

- Buttons live directly below the scoreboard, not beside or above the board.
- Keep touch targets at least 44px.

### 4. Minimum dartboard size

- Board must not shrink below a size where the smallest segments (doubles, triples, bull) are reliably tappable on a tablet.
- Supersedes the "always fits without scroll" rule of #1 when the viewport is too small: allow scrolling instead of shrinking the board.
- Note: `game.ts` sizes the board via container query (`min(100cqw, 100cqh)`); add a `min-width`/`min-height` floor.
- Pick the minimum by testing real touch accuracy on the tablet.

### 5. Game history behind an icon button

- New small icon button next to Undo and Miss opens a history of all thrown darts/actions of the current game (player, dart, score, bust/miss/undo).
- Source: the dart log in `game.service.ts`; derive entries via `replay`, no new stored state.
- Remove the text above the board showing the current player name and the previous throw result of the last player.

### 6. Throw display in the player card

- Move the three-throw value display (currently top right) into the player card.
- Throws stay visible until that player's next move (first dart of their next turn), not cleared when the turn switches.
- Depends on #2 (card layout) and #5 (replaces the top text).

### 7. Checkout path list

- When the active x01 player is in checkout range, list several routes (best first), not just one.
- Respect darts left in the turn and the out mode (straight / double / master) and double-in.
- Routes stay human-looking (cost-weighted, see `checkoutRoute()`); no permutation duplicates (T20 T18 vs T18 T20).
- Re-verify checkouts after touching `game-logic.ts` (e.g. 170, 167, 100, 40, 3, 2, bogeys like 169).

### 8. Sets and legs

- Setup (x01 only): "Sets to win" next to "Legs per set". Sets = 1 keeps today's legs-only behaviour.
- A set is won by the first player to reach the legs-per-set target; the match by the first to the sets target.
- Leg starter alternates each leg inside a set; the first leg of each new set is started by the player who did not start the previous set (PDC style).
- Scoreboard shows sets and legs; History row shows the format; winner dialog shows sets.
- Old saved matches without `sets` count as 1 set.
- Not included: PDC final-set two-clear-legs rule / tiebreaks.

### 9. TV-style match overview

- Panel directly under the player cards (x01 with sets or legs > 1; hidden for single-leg x01, cricket, atc).
- Header states the format: "First to 3 sets · 3 legs per set" plus start score and out mode.
- Sets mode: one column per completed set with the legs each player won, a highlighted live column for the current set, and a Sets total. Legs-only mode: a single Legs column.
- Marks who throws first in the current leg; highlights the active player.
- Data: `setLog` in game state (legs per player of each completed set); no new stored data.
- Must stay compact on phone portrait and with up to 8 players.

### 10. Deciding-set tie-break

- Setup (x01, sets > 1): option "Deciding set: win by 2 legs". Off by default; remembered like other options.
- Deciding set = 2-player match where both players are one set from winning. Not applied with 3+ players.
- In the deciding set a player needs the legs target **and** a 2-leg lead. Cap: at (2L-1)-(2L-1) the next leg wins (first to 3 legs: 5-5, max 6-5).
- Normal sets unchanged (3-2 wins a first-to-3 set).
- Overview and History show the tie-break in the format text; the set winner is the higher leg count in each set column.
- Re-verify legs/sets logic (see #8) after touching game-logic.ts.

### 11. 180 celebration

- Full-screen animation "ONE HUNDRED AND EIGHTY!" with the player name when a throw completes a 180 (x01 turn total).
- Fired only by a live throw: not on undo, replay, page reload or history view.
- Must not block input: next player can already throw while it plays (pointer-events: none). About 3 s.
- Respects `prefers-reduced-motion` (plain fade, no rotation/confetti).
- Pure CSS animation, no assets and no new dependencies. Sound is not included.

### 12. Sound and voice packs

- Voice packs in `client/public/sounds/<voice>/` with a `voice.json` that maps events to clip files (`{ "events": { "180": ["180.wav"] } }`). Adding a voice = adding a folder.
- No pack is bundled: the first clips were third-party recordings and were removed for licensing. The default pack is `sounds/default/` (own recording of `180.wav` plus `voice.json`). Only the `180` event is wired; other events are for later tasks.
- Sound toggle (🔊/🔇) in the header, remembered in localStorage, off by default.
- 180 animation plays the clip and lasts at least as long as the clip. Undo or leaving the game stops it.
- Web Audio so it works after the first tap on tablets; clips are preloaded; voice files are cached by the service worker.
- Known issue: `gameon.wav` is Microsoft ADPCM and does not play in browsers; re-export as PCM WAV or mp3 before using it.

### 13. Project name branding

- Browser tab title, PWA name and short name, header logo and doc titles show the project name.
- Not renamed on purpose: Docker service/image/volume (`dartboard`, `dartboard-data`) and `/data/dartboard.db`. Renaming would orphan the existing match database.
- Not changed: app icons (PNG files).

### 14. Bigger double and triple rings

- Double and triple rings are 24 units wide instead of 8 (regulation) and the bull is slightly bigger. Still looks like a dartboard; numbers keep their ring.
- Hit areas are the drawn shapes, so what you see is what you tap.

### 15. Bigger bullseye

- Inner bull radius 8 -> 11, outer bull radius 19 -> 25 (viewBox units; regulation is 6.35 / 15.9).
- Single areas inside the triple ring stay wide (25 to 86).

### 16. Permanent players (profiles)

- Server: `players` table (id, unique case-insensitive name, 1-30 chars) with GET/POST/PATCH/DELETE `/api/players`. POST is idempotent by id. Deleting a profile keeps played matches.
- Matches carry `config.playerIds` (profile id or null per player, same order as `players`); the server validates it; old matches without ids stay valid.
- Setup: saved players are picked from a list, guests stay free-text and can be saved with a 💾 button. Linked rows show the profile name. Last game's linked players are restored.
- New Players view (nav): add, rename, delete. Offline: last known list from localStorage.
- Not included: profile avatars/colours, merging profiles, linking old matches to profiles by name.

### 17. Player stats

- Per profile, from all matches that link it: matches played, wins, win rate.
- Notable visits, largest first: 180, 140-179, 100-139 (counted per visit/turn).
- Averages (x01): 3-dart average, first-9 average, checkout % (visits started in checkout range that finished the leg), highest checkout, best leg (fewest darts), average darts per leg won.
- Players overview sortable by matches, wins, win %, 180s, average.
- Stats are derived by replaying match darts, nothing new is stored.
- Limits: stats use the 500 most recent matches the server returns; guests and matches played before profiles are not counted. Cricket and Around the Clock only count matches and wins.

### 18. Theming

- The existing look is the `dark` theme. `light` is new. Colors are CSS tokens (`--bg`, `--surface`, `--text`, `--text-strong` (big scores and player names), `--muted`, `--accent`, `--on-accent`, `--control`, `--fill`, `--fill-strong`, `--line`, `--ghost-border`, `--warn`, `--danger`, `--scrim`) in `styles.css`; components use only tokens, no hex.
- `Theme` service (`theme.ts`) sets `data-theme` on `<html>` and the `theme-color` meta, saved in localStorage `dartboard.theme`. An inline script in `index.html` applies it before first paint.
- Header button shows the current theme icon and opens a menu to pick a theme (closes on pick, outside tap or Escape). Add a theme = one entry in `THEMES` + one token block in `styles.css`.
- The dartboard keeps its real-board colors in every theme. The 180 celebration keeps its own colors.

### 19. Cancel game

- "✕ Cancel game" sits at the top of the game history dialog (☰), away from the Undo/Miss buttons so it is not tapped by accident. A second step asks for confirmation.
- Cancelling discards the game: it is not saved to the server or the offline queue, the stored running game is removed, and the app returns to New game. The last used setup stays as the default.
- Finished games have no cancel: they are already saved, use New game or Rematch.

### 20. Landing page

- New `home` view (`home.ts`): logo, wordmark, tagline, big "New game" (or "Resume game" + "New game" while a game runs), History and Players shortcuts.
- The header logo + wordmark is a button that opens it from anywhere. Leaving a running game this way keeps it; Resume continues it.
- App start: landing page when there is no running game. A game running before a reload still reopens directly.

### 21. Ocean theme

- Third theme `ocean`: deep navy background (`#0a1628`), blue surfaces, violet accent (`#a78bfa`). Added as one `THEMES` entry plus one token block in `styles.css`.
- Picked from the header theme menu (dark, light, ocean).

### 22. Home button on the end card

- The win dialog has a full-width "Go to home screen" button under Undo / Rematch / New game.
- The result is already saved (or queued offline) when the dialog shows, so the finished game is dropped from the running state: the landing page then offers "New game", not "Resume game".

### 23. Live scorecard for other devices

- Server owns live games: in-memory store persisted to a `live_games` table, so a restart does not lose a running game. Single-tablet mode stays as is and works offline; a live game is an opt-in extension of it.
- Host starts a live game from a running or new game and gets a QR code (client-side generator, no scanner in the app: the phone camera opens the link). Link: `<origin>/#/join/<code>`. The code is a random 128-bit id, there is no endpoint that lists games.
- Phones open the link, enter a name and get a seat token (kept in localStorage, so a reload or a sleeping phone rejoins the same seat). Names are unique per game, case-insensitive; the server answers 409 on a clash. A name equal to a saved player claims that profile (once per game) and links `playerIds`.
- Updates via SSE (`GET /api/games/:code/events`): full snapshot on connect, then new darts. Phones render the existing scoreboard read-only from `replay(config, darts)`; only the host posts darts (host token).
- QR base URL: the origin the host opened, or `PUBLIC_URL` when set (needed when the tablet runs on `localhost`). Must work self-hosted on a LAN and public behind Traefik on its own subdomain.
- Update the CLAUDE.md rule about exposed data: live games expose names and darts, but only to holders of the code.

### 24. Spike: own-device scoring

- Question: can each player throw on their own phone without accounts? Prototype `POST /api/games/:code/darts {seatToken, seq}`: accepted only for the current seat and when `seq` equals the dart count, else 409 and the client resyncs.
- Decide: who may undo (host, or last thrower), host override for absent or offline seats, kick, what a phone shows when it is not its turn, and whether the board is usable on a phone in portrait.
- Output: short findings and a go / no-go with an effort estimate. Builds on #23.

### 25. Multi-device hardening

- SSE through Traefik (no response buffering, keepalive comments); the service worker must not cache or intercept `/api` streams.
- Limits: max live games, max 8 seats, body size, idle expiry of abandoned games, per-IP rate limit on join. Check the Docker limits still hold with open SSE connections.
- Docs: README section for self-hosting (LAN, `PUBLIC_URL`) and public hosting behind Traefik on a subdomain.

### 26. AGPL source link in the app

- Why: AGPL-3.0 section 13 requires anyone who modifies the program and lets users use it over a network to prominently offer those users the source of their version. Shipping the link from the start means forks that host a modified version already have the mechanism and only need to point it at their own source.
- Not required for us: the copyright holder is not bound by their own licence, and users running an unmodified copy have no duty. This is a transparency courtesy and fork-readiness.
- Add a small footer on the landing page (and maybe the settings or about view): "Open source (AGPL-3.0) · Source code", linking to the repository. Add the same non-affiliation line as the README next to it: "Independent open-source project, not affiliated with or linked to any other products, brands or services."
- The URL is one constant in one place (env or build-time config), so self-hosters and forks change it without touching components. The licence name links to the `LICENSE` file.
- Done: `legal.ts` shows "Open source (AGPL-3.0) · Source code · License" and the non-affiliation line on the landing page and in a new Settings > About panel. URLs and text live in `BRAND` (`brand.ts`). Links open in a new tab with `noopener noreferrer`. The repository is private for now, so the links only work for people with access until it goes public.
- Still before going public: the old voice clips were purged from history (done); decide `VOICE_UPLOADS` for the public deployment (see #27).

### 27. Burger menu and Settings

- Header: logo, New (and Game while a game runs) and a burger button at the top right. The menu holds History, Players and Settings; it closes on pick, outside tap and Escape, and the burger is highlighted while one of those views is open. The theme and sound buttons moved out of the header into Settings.
- Settings: theme picker, sound on/off, volume, a test button, and the voice section.
- Voices: the built-in Default (`public/sounds/default/`) plus any number of named custom voices. Each custom voice holds one recording per event (today the 180 call) and falls back to the default clip for events it has none for. Add, rename, delete, upload, replace, remove and preview are in the UI. The chosen voice is remembered per device; if it was deleted elsewhere the device falls back to Default.
- Storage is on the server (`server/voices.js`, blobs in SQLite) so all devices share voices. Because there is no auth the API is bounded: 1 MB per clip, 20 voices, event names from a fixed list, audio type detected from the bytes (MP3, M4A, WAV, OGG), clips served with `nosniff`. `VOICE_UPLOADS=off` makes it read-only for public hosting: set in `.env` (see `.env.example`) or the environment, wired through `docker-compose.yml`; unknown values fail closed to off, and the startup log prints the state. In that mode Settings hides the add, upload, rename and delete controls and existing voices stay usable. The client also checks that the file decodes and is at most 10 seconds before uploading.
- Clips are cached by the service worker (data group `voice-clips`); the clip URL carries the upload time, so a replaced recording gets a new URL.

### 29. Advanced stats and training

- A game with one player is training (`isTraining` in `player-stats.ts`). Match stats on the player card and in History skip it; the card shows the number of training sessions.
- "Advanced stats" on the player card opens the `stats` view (`player-detail.ts`) for that player, with a Matches / Training switch.
- Contents: KPI tiles, takeaways (`takeaways.ts`, rule-based, each rule needs a minimum sample), visit ranges 180 / 140–179 / 100–139 / 80–99 / 60–79 / 40–59 / 0–39 / bust, hit counts T20–T15, single bull, bull, and three SVG charts in `charts/`: dartboard heatmap, radar of hit rate per finishing double, line of the 3-dart average by visit in the leg.
- The dart log has no aim, so a dart counts as an attempt at a double when the remaining score is finishable with one double (2–40 even, or 50) under double out. The log also does not tell inner from outer single, so the heatmap shades both single areas of a number the same.
- The leg curve only uses visits started above 170, so setup and checkout darts do not pull it down. A position is drawn while at least 5 visits back it.
- Filters: game mode (All modes / X01 / Cricket / Around the Clock) and period (All time / 90 days / 30 days). They apply to every panel except the trend; games without a finish time never pass a period filter. Panel subtitles name the active filter.
- Trend (X01 only, hidden for Cricket and Around the Clock): 3-dart average per game with a dart-weighted moving average over the last 10 games, and the change of the last 90 days against the 90 days before. The change needs at least 3 X01 games on each side. The trend ignores the period filter.
- Panels follow the mode filter. X01: 3-dart avg, first 9, checkout, visits, doubles radar, leg curve, trend. Cricket: marks per round (marks on 15–20 and bull per 3 darts). Around the Clock: share of darts on the current target, darts per number, hit rate per number in the sequence; no doubles, leg curve or T20–T15 hits. "All modes" shows a mode's panels once it has data. Hits and the takeaway rules about the 20 and 19 leave Around the Clock darts out (they follow the sequence); the heatmap keeps them.
- Heat zones (Cricket and Around the Clock, chart `charts/zone-map.ts`): a zone is a number and its two board neighbours; its value is darts per hit. Around the Clock: darts and hits at the three targets (the target of each dart is known), the bull is a zone of its own. Cricket (15–20): darts that landed on the number or a neighbour against darts on the number, since the log has no aim; the bull and darts off the board are left out. Colour: red = fewer darts per hit (power zone), blue = more (weak zone). Every zone with a dart is coloured: 1 dart per hit is the best possible and always full red, the average is neutral, twice the average darts per hit (or no hit) is full blue. The red side is scaled between the average and 1, so it does not wash out when the average is close to 1. Power or weak zone from a quarter of the way to either end. Colours are the tokens `--hot` and `--cold`.
