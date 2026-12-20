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
- `src/games/types.ts` - `GameInfo` (id, Hebrew name, description, emoji icon, color, `best`: "high" (default) or
  "low", `unit`, Component) and `GameProps` (`onScore(score)`). "high" games report the score on every change (the app
  shows it live and keeps the highest); "low" games (moves, seconds) report once, when a round is won (the app keeps the
  smallest above 0, and shows only the best in the top bar).
- `src/games/<game>/` - one folder per game: `index.ts` (its `GameInfo`), `logic.ts` (the rules, no React),
  the component.
  - `snake/` - 17x17 grid on a canvas, wall = game over, speeds up every 5 points (75-150 ms), up to 2 queued turns,
    pauses when the app is hidden. Controls: swipe (continuous), arrows/WASD, the on-screen pad.
  - `g2048/` - tiles with ids positioned by CSS vars (`--r`/`--c`) so they slide; merged tiles stay one move as
    `gone` under the new one. The round in progress is saved (`my-games-2048-board`); the "won" overlay once at 2048.
  - `tictactoe/` - modes: easy computer (wins if it can, blocks half the time, else random), hard (memoized minimax,
    never loses - checked over every game), two players on one phone. The player is X; rounds take turns starting.
    Score = wins in a row against the computer (a draw keeps it, a loss ends it); two-player rounds don't count.
  - `memory/` - 8 pairs of emoji on 4x4; score = moves (low). `connect4/` - like tictactoe; hard = negamax with
    alpha-beta, 5 plies + a window evaluation (~20 ms a move; checked: always beats easy). `mines/` - 9x9, 10 mines,
    placed after the first tap away from it; dig / flag toggle, right-click flags, tapping a satisfied number opens its
    neighbors; score = seconds (low). `simon/` ("רצף צבעים") - 4 pads with notes (`lib/sound.ts`), score = rounds.
  - `blocks/` - a `Blocks` class (10x18, 7-bag, a random palette color per piece - not the classic color per shape -, wall kicks, ghost, levels every 10 lines); canvas; tap rotates, drag
    moves, buttons. `runner/` ("קפיצה") - a `Runner` class, canvas 400x320, speed 260→620; an auto-player test showed
    every obstacle can be jumped at top speed. `bricks/` - a `Breaker` class, canvas 360x480, sub-stepped collisions,
    the paddle follows the finger, lifting it launches; a new wall per level.
  - `slide/` - 15 puzzle shuffled by legal moves (always solvable), taps only (a swipe would also end on a tile);
    score = moves (low). `sudoku/` - 4x4 / 6x6 generated with a unique solution; score = boards solved, kept in
    `my-games-sudoku-solved`. `math/` - 60 s, 4 choices, harder every 5 right answers.
- `src/lib/best.ts` - best scores, localStorage `my-games-best` (`{ [gameId]: score }`).
- `src/lib/controls.ts` - `Dir`, `useArrowKeys`, `useSwipe(onDir, continuous, onTap)` (pointer events; the board
  needs `touch-action: none`, which `.board` has).
- `src/lib/loop.ts` - `useFrame(fn(dt), running)` (requestAnimationFrame), `useOnHide` (pause when the app is hidden),
  `useSeconds`. Moving games keep their state in a class held in `useState(() => ({ g: new X(), reset() {...} }))`,
  draw on a canvas every frame and put only what the screen shows (phase, score) in React state.
- `src/lib/sound.ts` - `tone()` and `sounds` (good / bad / click / win), synthesized with Web Audio.
- `src/styles.css` - all styles: dark navy background, chunky outlined cards and buttons.

## Adding a game
1. `src/games/<name>/` with `logic.ts`, `<Name>.tsx` (a component taking `GameProps`; call `onScore` when the score
   changes and with 0 on a new round) and `index.ts` exporting a `GameInfo` with a new, permanent `id`.
2. Add it to `GAMES` in `src/games/index.ts`.
3. Use `.game` / `.board` / `.overlay` / `.btn` from `styles.css` so it looks like the others; put `dir="ltr"` on the board.
4. Run the checks and play it in the browser at phone size.

## Rules
- Original look and names only: game genres are fine, but no copied art, sounds, names or trademarks of existing games -
  also no trademark color schemes (the four-in-a-row board is violet with mint / pink discs, the color pads are 4 squares
  in our palette, the falling blocks get random colors).
  Free assets only if needed (Kenney.nl / OpenGameArt, CC0), noted in the README.
- The repo is public: no family names, photos or personal details. The commit email is the GitHub noreply address set
  in this repo's git config.
- UI text is Hebrew, right to left.
- React Compiler lint rules: no `setState` inside effects without need, no reading refs during render, no mutating
  `useState` values directly - keep game/gesture objects in `useState(() => ...)` and change them through their methods.
- Commit and push only when the owner asks.
