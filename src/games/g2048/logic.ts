// 2048 rules, no React: a 4x4 board, a swipe slides every tile, two equal tiles that meet merge into their sum.
import { DIRS, type Dir } from "../../lib/controls";

export const N = 4;
export const GOAL = 2048;

export type Tile = {
  /** stays the same while the tile slides, so the screen can animate it */
  id: number;
  value: number;
  r: number;
  c: number;
  /** merged into another tile on the last move: drawn under it for the slide, then gone */
  gone?: boolean;
  /** made by a merge on the last move (a short "pop") */
  merged?: boolean;
  /** appeared after the last move */
  fresh?: boolean;
};

export type Board = { tiles: Tile[]; score: number; nextId: number };

function addRandom(b: Board) {
  const live = b.tiles.filter((t) => !t.gone);
  const free: { r: number; c: number }[] = [];
  for (let r = 0; r < N; r++)
    for (let c = 0; c < N; c++) if (!live.some((t) => t.r === r && t.c === c)) free.push({ r, c });
  if (!free.length) return;
  const cell = free[Math.floor(Math.random() * free.length)];
  b.tiles.push({ id: b.nextId++, value: Math.random() < 0.9 ? 2 : 4, ...cell, fresh: true });
}

export function newBoard(): Board {
  const b: Board = { tiles: [], score: 0, nextId: 1 };
  addRandom(b);
  addRandom(b);
  return b;
}

/** Slides the board; returns a new board, or null if nothing could move that way. */
export function move(prev: Board, d: Dir): Board | null {
  const { dr, dc } = DIRS[d];
  const tiles: Tile[] = prev.tiles.filter((t) => !t.gone).map((t) => ({ ...t, merged: false, fresh: false }));
  const at = (r: number, c: number) => tiles.find((t) => !t.gone && t.r === r && t.c === c);
  let score = prev.score;
  let moved = false;
  for (let line = 0; line < N; line++) {
    // the line's cells from the edge the tiles move toward
    const cells: { r: number; c: number }[] = [];
    for (let i = 0; i < N; i++) {
      const k = dr + dc > 0 ? N - 1 - i : i;
      cells.push(dr !== 0 ? { r: k, c: line } : { r: line, c: k });
    }
    const inLine = cells.map((p) => at(p.r, p.c)).filter((t): t is Tile => !!t);
    let pos = 0;
    let last: Tile | undefined;
    for (const t of inLine) {
      if (last && !last.merged && last.value === t.value) {
        last.value *= 2;
        last.merged = true;
        score += last.value;
        t.r = last.r;
        t.c = last.c;
        t.gone = true;
        moved = true;
        continue;
      }
      const target = cells[pos++];
      if (t.r !== target.r || t.c !== target.c) moved = true;
      t.r = target.r;
      t.c = target.c;
      last = t;
    }
  }
  if (!moved) return null;
  const next: Board = { tiles, score, nextId: prev.nextId };
  addRandom(next);
  return next;
}

export function canMove(b: Board): boolean {
  return (["up", "down", "left", "right"] as Dir[]).some((d) => move(b, d) !== null);
}

export const maxTile = (b: Board) => Math.max(0, ...b.tiles.filter((t) => !t.gone).map((t) => t.value));
