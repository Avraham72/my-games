// Small sudoku, no React: 4x4 (boxes of 2x2) or 6x6 (boxes of 2 rows x 3 columns), every puzzle has one solution.
export type Size = 4 | 6;
export const boxOf = (size: Size) => (size === 4 ? { h: 2, w: 2 } : { h: 2, w: 3 });
/** 0 = empty */
export type Grid = number[];

const shuffle = <T,>(a: T[]) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

/** The cells that share a row, column or box with cell i. */
export function peers(size: Size, i: number): number[] {
  const { h, w } = boxOf(size);
  const r = Math.floor(i / size);
  const c = i % size;
  const br = r - (r % h);
  const bc = c - (c % w);
  const out = new Set<number>();
  for (let k = 0; k < size; k++) {
    out.add(r * size + k);
    out.add(k * size + c);
  }
  for (let rr = br; rr < br + h; rr++) for (let cc = bc; cc < bc + w; cc++) out.add(rr * size + cc);
  out.delete(i);
  return [...out];
}

const allowed = (size: Size, g: Grid, i: number, v: number) => peers(size, i).every((j) => g[j] !== v);

function fill(size: Size, g: Grid): boolean {
  const i = g.indexOf(0);
  if (i < 0) return true;
  for (const v of shuffle(Array.from({ length: size }, (_, k) => k + 1))) {
    if (!allowed(size, g, i, v)) continue;
    g[i] = v;
    if (fill(size, g)) return true;
  }
  g[i] = 0;
  return false;
}

/** How many solutions (stops counting at 2). */
function count(size: Size, g: Grid): number {
  const i = g.indexOf(0);
  if (i < 0) return 1;
  let n = 0;
  for (let v = 1; v <= size && n < 2; v++) {
    if (!allowed(size, g, i, v)) continue;
    g[i] = v;
    n += count(size, g);
  }
  g[i] = 0;
  return n;
}

/** A new puzzle: a full grid, then cells taken away while the solution stays the only one. */
export function newPuzzle(size: Size): { puzzle: Grid; solution: Grid } {
  const solution: Grid = Array(size * size).fill(0);
  fill(size, solution);
  const puzzle = [...solution];
  const keep = size === 4 ? 6 : 14; // about how many numbers are given
  for (const i of shuffle(puzzle.map((_, k) => k))) {
    if (puzzle.filter(Boolean).length <= keep) break;
    const v = puzzle[i];
    puzzle[i] = 0;
    if (count(size, [...puzzle]) !== 1) puzzle[i] = v;
  }
  return { puzzle, solution };
}

/** The cells whose number repeats in their row, column or box. */
export function conflicts(size: Size, g: Grid): Set<number> {
  const bad = new Set<number>();
  g.forEach((v, i) => {
    if (v && peers(size, i).some((j) => g[j] === v)) bad.add(i);
  });
  return bad;
}

export const isDone = (size: Size, g: Grid) => g.every(Boolean) && conflicts(size, g).size === 0;
