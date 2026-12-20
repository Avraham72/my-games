# CLAUDE.md

My Games: a collection of small phone games for the owner and his family. The owner speaks Hebrew (often voice-typed
and garbled): answer in Hebrew. `README.md` (Hebrew) describes the app. Built the same way as his "My English" app
(`..\My English`), on purpose: same stack, same hosting, same install flow.

## Basics
- Vite 7 + React 19 + TypeScript, a PWA (`vite-plugin-pwa`, autoUpdate). Fully offline: no server, no AI, no paid
  services, no network calls.
- Hosting: GitHub Pages from the **public** repo github.com/Avraham72/my-games → https://avraham72.github.io/my-games/.
  Every push to `main` deploys by itself (`.github/workflows/pages.yml`, ~1-2 min). Check a deploy with `gh run watch`.
  (The first time, Pages must be set to "GitHub Actions" in the repo's Settings → Pages.)
- Installed from the browser: Android Chrome → ⋮ → Install app; iPhone Safari → Share → Add to Home Screen.
  An Android APK (wrap with Capacitor) or Google Play is possible later - not started.

## Commands
- `npm run dev` → http://localhost:5175 (`.claude/launch.json` "my-games"; if the preview tool can't find it, run
  `npx vite --port 5175 --strictPort` in the background).
- Checks (no tests): `npx tsc --noEmit` and `npm run lint` (ESLint 9 + typescript-eslint + react-hooks 7, which
  includes the React Compiler rules). `npm run build` = type check + build into `dist/`. Check in the browser at phone
  size (390x844); game rules can be checked from the browser console with `await import('/src/games/<id>/logic.ts')`.
- `npm run icons` = the PNG icons from `public/icon.svg` (`scripts/make-icons.mjs`, the same script as My English: the
  first `<rect>` must stay `width="512" height="512" rx="112"`).
- Windows: write files without a BOM (Node / the Write tool); `git commit -F <file>` for messages.

## Code map
- `src/App.tsx` - home (a card per game with its best score) and the game screen (top bar: back, name, score, best).
  Opening a game pushes a history entry, so the phone's back button returns to the list.
- `src/games/index.ts` - **the list of games** (`GAMES`), in home-screen order.
- `src/games/types.ts` - `GameInfo` (id, Hebrew name, description, emoji icon, color, Component) and `GameProps`
  (`onScore(score)`: the game reports its score, the app shows it and saves the best).
- `src/games/<game>/` - one folder per game: `index.ts` (its `GameInfo`), `logic.ts` (the rules, no React),
  the component.
  - `snake/` - 17x17 grid on a canvas, wall = game over, speeds up every 5 points (75-150 ms), up to 2 queued turns,
    pauses when the app is hidden. Controls: swipe (continuous), arrows/WASD, the on-screen pad.
  - `g2048/` - tiles with ids positioned by CSS vars (`--r`/`--c`) so they slide; merged tiles stay one move as
    `gone` under the new one. The round in progress is saved (`my-games-2048-board`); the "won" overlay once at 2048.
  - `tictactoe/` - modes: easy computer (wins if it can, blocks half the time, else random), hard (memoized minimax,
    never loses - checked over every game), two players on one phone. The player is X; rounds take turns starting.
    Score = wins in a row against the computer (a draw keeps it, a loss ends it); two-player rounds don't count.
- `src/lib/best.ts` - best scores, localStorage `my-games-best` (`{ [gameId]: score }`).
- `src/lib/controls.ts` - `Dir`, `useArrowKeys`, `useSwipe` (pointer events; the board needs `touch-action: none`,
  which `.board` has).
- `src/styles.css` - all styles: dark navy background, chunky outlined cards and buttons.

## Adding a game
1. `src/games/<name>/` with `logic.ts`, `<Name>.tsx` (a component taking `GameProps`; call `onScore` when the score
   changes and with 0 on a new round) and `index.ts` exporting a `GameInfo` with a new, permanent `id`.
2. Add it to `GAMES` in `src/games/index.ts`.
3. Use `.game` / `.board` / `.overlay` / `.btn` from `styles.css` so it looks like the others; put `dir="ltr"` on the board.
4. Run the checks and play it in the browser at phone size.

## Rules
- Original look and names only: game genres are fine, but no copied art, sounds, names or trademarks of existing games.
  Free assets only if needed (Kenney.nl / OpenGameArt, CC0), noted in the README.
- The repo is public: no family names, photos or personal details. The commit email is the GitHub noreply address set
  in this repo's git config.
- UI text is Hebrew, right to left.
- React Compiler lint rules: no `setState` inside effects without need, no reading refs during render, no mutating
  `useState` values directly - keep game/gesture objects in `useState(() => ...)` and change them through their methods.
- Commit and push only when the owner asks.
