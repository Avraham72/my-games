// The sliding puzzle: 15 numbered tiles and one gap on a 4x4 board, put them back in order.
import { DIRS, type Dir } from "../../lib/controls";

export const N = 4;
/** tiles[cell] = the number on it, 0 = the gap */
export type Tiles = number[];

export const solved = (): Tiles => [...Array.from({ length: N * N - 1 }, (_, i) => i + 1), 0];
export const isSolved = (t: Tiles) => t.every((v, i) => v === (i === N * N - 1 ? 0 : i + 1));

/** Moves the tile at `cell` toward the gap if it is in the gap's row or column (several tiles slide together). */
export function slide(t: Tiles, cell: number): Tiles | null {
  const gap = t.indexOf(0);
  const [gr, gc, r, c] = [Math.floor(gap / N), gap % N, Math.floor(cell / N), cell % N];
  if (cell === gap || (gr !== r && gc !== c)) return null;
  const step = gr === r ? (c > gc ? 1 : -1) : c === gc ? (r > gr ? N : -N) : 0;
  const next = [...t];
  for (let at = gap; at !== cell; at += step) next[at] = next[at + step];
  next[cell] = 0;
  return next;
}

/** A swipe moves the tile next to the gap in that direction into it. */
export function slideDir(t: Tiles, d: Dir): Tiles | null {
  const gap = t.indexOf(0);
  // swiping left moves the tile on the gap's right into the gap
  const r = Math.floor(gap / N) - DIRS[d].dr;
  const c = (gap % N) - DIRS[d].dc;
  if (r < 0 || c < 0 || r >= N || c >= N) return null;
  return slide(t, r * N + c);
}

/** A random board reached by legal moves from the solved one, so it can always be solved. */
export function shuffled(): Tiles {
  let t = solved();
  let prevGap = -1;
  for (let k = 0; k < 400 || isSolved(t); k++) {
    const gap = t.indexOf(0);
    const near = [gap - N, gap + N, gap % N ? gap - 1 : -1, gap % N < N - 1 ? gap + 1 : -1].filter(
      (x) => x >= 0 && x < N * N && x !== prevGap,
    );
    prevGap = gap;
    t = slide(t, near[Math.floor(Math.random() * near.length)]) ?? t;
  }
  return t;
}
