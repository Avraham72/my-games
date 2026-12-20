// Tic-tac-toe rules, no React: a 3x3 board, three in a row wins, and a computer player.
export type Mark = "X" | "O";
export type Cell = Mark | null;
export type Board = Cell[]; // 9 cells, row by row

export const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

export const emptyBoard = (): Board => Array<Cell>(9).fill(null);

/** The winner and their line, "draw" when the board is full, or null while the game goes on. */
export function result(b: Board): { winner: Mark; line: number[] } | "draw" | null {
  for (const line of LINES) {
    const [a, c, d] = line;
    if (b[a] && b[a] === b[c] && b[a] === b[d]) return { winner: b[a], line };
  }
  return b.every(Boolean) ? "draw" : null;
}

const other = (m: Mark): Mark => (m === "X" ? "O" : "X");
const free = (b: Board) => b.flatMap((v, i) => (v ? [] : [i]));
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

/** A move that completes a line for `m`, if there is one. */
function winningMove(b: Board, m: Mark): number | undefined {
  return free(b).find((i) => {
    const t = [...b];
    t[i] = m;
    const r = result(t);
    return r !== null && r !== "draw" && r.winner === m;
  });
}

// positions already worked out (there are only a few thousand), so the search is instant even on an empty board
const memo = new Map<string, number>();

/** Full search: +10 a win for `me` (sooner is better), -10 a loss, 0 a draw. */
function minimax(b: Board, turn: Mark, me: Mark, depth: number): number {
  const key = b.map((v) => v ?? "-").join("") + turn + me + depth;
  const known = memo.get(key);
  if (known !== undefined) return known;
  const r = result(b);
  let score: number;
  if (r === "draw") score = 0;
  else if (r) score = r.winner === me ? 10 - depth : depth - 10;
  else {
    const scores = free(b).map((i) => {
      const t = [...b];
      t[i] = turn;
      return minimax(t, other(turn), me, depth + 1);
    });
    score = turn === me ? Math.max(...scores) : Math.min(...scores);
  }
  memo.set(key, score);
  return score;
}

export type Level = "easy" | "hard";

/**
 * The computer's move for `me`.
 * easy: wins if it can, blocks a win half the time, otherwise plays anywhere - beatable.
 * hard: never loses (a random choice among the best moves, so games differ).
 */
export function computerMove(b: Board, me: Mark, level: Level): number {
  const cells = free(b);
  if (level === "easy") {
    const win = winningMove(b, me);
    if (win !== undefined) return win;
    const block = winningMove(b, other(me));
    if (block !== undefined && Math.random() < 0.5) return block;
    return pick(cells);
  }
  const scored = cells.map((i) => {
    const t = [...b];
    t[i] = me;
    return { i, s: minimax(t, other(me), me, 1) };
  });
  const best = Math.max(...scored.map((x) => x.s));
  return pick(scored.filter((x) => x.s === best)).i;
}
