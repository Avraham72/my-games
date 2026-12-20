// Minesweeper rules, no React: a 9x9 field with 10 hidden mines; every open cell shows how many mines touch it.
export const W = 9;
export const H = 9;
export const MINES = 10;

export type Cell = { mine: boolean; open: boolean; flag: boolean; n: number };
export type Field = { cells: Cell[]; placed: boolean; lost: boolean };

export const newField = (): Field => ({
  cells: Array.from({ length: W * H }, () => ({ mine: false, open: false, flag: false, n: 0 })),
  placed: false,
  lost: false,
});

export function neighbors(i: number): number[] {
  const r = Math.floor(i / W);
  const c = i % W;
  const out: number[] = [];
  for (let dr = -1; dr <= 1; dr++)
    for (let dc = -1; dc <= 1; dc++) {
      const rr = r + dr;
      const cc = c + dc;
      if ((dr || dc) && rr >= 0 && cc >= 0 && rr < H && cc < W) out.push(rr * W + cc);
    }
  return out;
}

/** Mines go in after the first tap, never on it or next to it - the first tap always opens an area. */
function placeMines(cells: Cell[], safe: number) {
  const banned = new Set([safe, ...neighbors(safe)]);
  let left = MINES;
  while (left > 0) {
    const i = Math.floor(Math.random() * cells.length);
    if (banned.has(i) || cells[i].mine) continue;
    cells[i].mine = true;
    left--;
  }
  cells.forEach((cell, i) => (cell.n = neighbors(i).filter((j) => cells[j].mine).length));
}

/** Opens a cell (an empty one opens its whole empty area). Returns a new field. */
export function dig(f: Field, i: number): Field {
  if (f.lost || f.cells[i].open || f.cells[i].flag) return f;
  const cells = f.cells.map((c) => ({ ...c }));
  if (!f.placed) placeMines(cells, i);
  if (cells[i].mine) {
    cells.forEach((c) => c.mine && (c.open = true));
    return { cells, placed: true, lost: true };
  }
  const todo = [i];
  while (todo.length) {
    const k = todo.pop()!;
    if (cells[k].open || cells[k].flag) continue;
    cells[k].open = true;
    if (cells[k].n === 0) todo.push(...neighbors(k).filter((j) => !cells[j].open));
  }
  return { cells, placed: true, lost: false };
}

/** Tapping an open number whose flags are all placed opens the rest of its neighbors (a shortcut). */
export function chord(f: Field, i: number): Field {
  const cell = f.cells[i];
  if (!cell.open || cell.n === 0) return f;
  const around = neighbors(i);
  if (around.filter((j) => f.cells[j].flag).length !== cell.n) return f;
  return around.reduce((acc, j) => dig(acc, j), f);
}

export function toggleFlag(f: Field, i: number): Field {
  if (f.lost || f.cells[i].open) return f;
  return { ...f, cells: f.cells.map((c, k) => (k === i ? { ...c, flag: !c.flag } : c)) };
}

export const isWon = (f: Field) => !f.lost && f.cells.every((c) => c.mine || c.open);
export const flagsLeft = (f: Field) => MINES - f.cells.filter((c) => c.flag).length;
