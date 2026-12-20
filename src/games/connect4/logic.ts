// Four-in-a-row rules, no React: 7 columns x 6 rows, discs fall to the lowest free spot, four in a line wins.
export const COLS = 7;
export const ROWS = 6;
export type Disc = "R" | "Y";
export type Board = (Disc | null)[]; // row by row, row 0 at the top

export const emptyBoard = (): Board => Array(COLS * ROWS).fill(null);
export const other = (d: Disc): Disc => (d === "R" ? "Y" : "R");
const at = (r: number, c: number) => r * COLS + c;

/** The row the disc lands in, or -1 when the column is full. */
export function landRow(b: Board, col: number): number {
  for (let r = ROWS - 1; r >= 0; r--) if (!b[at(r, col)]) return r;
  return -1;
}

export function drop(b: Board, col: number, d: Disc): Board | null {
  const r = landRow(b, col);
  if (r < 0) return null;
  const next = [...b];
  next[at(r, col)] = d;
  return next;
}

const DIRS = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1],
];

/** Every line of 4 cells on the board (69 of them). */
const WINDOWS: number[][] = [];
for (let r = 0; r < ROWS; r++)
  for (let c = 0; c < COLS; c++)
    for (const [dr, dc] of DIRS) {
      const cells = [0, 1, 2, 3].map((k) => [r + dr * k, c + dc * k]);
      if (cells.every(([rr, cc]) => rr >= 0 && rr < ROWS && cc >= 0 && cc < COLS)) WINDOWS.push(cells.map(([rr, cc]) => at(rr, cc)));
    }

export function result(b: Board): { winner: Disc; line: number[] } | "draw" | null {
  for (const w of WINDOWS) {
    const d = b[w[0]];
    if (d && w.every((i) => b[i] === d)) return { winner: d, line: w };
  }
  return b.every(Boolean) ? "draw" : null;
}

const validCols = (b: Board) => [3, 2, 4, 1, 5, 0, 6].filter((c) => !b[at(0, c)]); // center first: better pruning

/** How good the board looks for `me` (no winner yet). */
function evaluate(b: Board, me: Disc): number {
  const them = other(me);
  let s = 0;
  for (let r = 0; r < ROWS; r++) if (b[at(r, 3)] === me) s += 3; // the center column is worth most
  for (const w of WINDOWS) {
    let mine = 0;
    let theirs = 0;
    for (const i of w) {
      if (b[i] === me) mine++;
      else if (b[i] === them) theirs++;
    }
    if (mine && theirs) continue;
    if (mine === 3) s += 5;
    else if (mine === 2) s += 2;
    if (theirs === 3) s -= 4;
  }
  return s;
}

function negamax(b: Board, depth: number, alpha: number, beta: number, turn: Disc, me: Disc): number {
  const r = result(b);
  const sign = turn === me ? 1 : -1;
  if (r === "draw") return 0;
  if (r) return (r.winner === turn ? 1 : -1) * (100000 + depth); // a sooner win is better
  if (depth === 0) return sign * evaluate(b, me);
  let best = -Infinity;
  for (const c of validCols(b)) {
    const v = -negamax(drop(b, c, turn)!, depth - 1, -beta, -alpha, other(turn), me);
    if (v > best) best = v;
    if (v > alpha) alpha = v;
    if (alpha >= beta) break;
  }
  return best;
}

export type Level = "easy" | "hard";

/** easy: takes a win, blocks half the time, else a random column; hard: looks 5 moves ahead. */
export function computerMove(b: Board, me: Disc, level: Level): number {
  const cols = validCols(b);
  const winNow = cols.find((c) => {
    const r = result(drop(b, c, me)!);
    return r && r !== "draw";
  });
  if (winNow !== undefined) return winNow;
  if (level === "easy") {
    const block = cols.find((c) => {
      const r = result(drop(b, c, other(me))!);
      return r && r !== "draw";
    });
    if (block !== undefined && Math.random() < 0.5) return block;
    return cols[Math.floor(Math.random() * cols.length)];
  }
  let best = -Infinity;
  let pick = cols[0];
  for (const c of cols) {
    const v = -negamax(drop(b, c, me)!, 4, -Infinity, -best, other(me), me);
    if (v > best) {
      best = v;
      pick = c;
    }
  }
  return pick;
}
