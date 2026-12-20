// Snake rules, no React: a grid, the snake grows by eating, hitting a wall or itself ends the round.
import { DIRS, opposite, type Dir } from "../../lib/controls";

export const SIZE = 17;

export type Point = { r: number; c: number };

export type SnakeState = {
  /** head first */
  body: Point[];
  dir: Dir;
  /** turns waiting for the next steps (at most 2, so fast double swipes aren't lost) */
  queue: Dir[];
  food: Point;
  score: number;
  alive: boolean;
};

const same = (a: Point, b: Point) => a.r === b.r && a.c === b.c;

function freeCell(body: Point[]): Point {
  const free: Point[] = [];
  for (let r = 0; r < SIZE; r++)
    for (let c = 0; c < SIZE; c++) if (!body.some((p) => p.r === r && p.c === c)) free.push({ r, c });
  return free[Math.floor(Math.random() * free.length)] ?? { r: 0, c: 0 };
}

export function newSnake(): SnakeState {
  const mid = Math.floor(SIZE / 2);
  const body = [
    { r: mid, c: 6 },
    { r: mid, c: 5 },
    { r: mid, c: 4 },
  ];
  return { body, dir: "right", queue: [], food: freeCell(body), score: 0, alive: true };
}

/** Queues a turn; a turn straight back into the snake or repeating the last one is ignored. */
export function turn(s: SnakeState, d: Dir) {
  const last = s.queue[s.queue.length - 1] ?? s.dir;
  if (d === last || opposite(d, last) || s.queue.length >= 2) return;
  s.queue.push(d);
}

/** One step forward (changes the state in place). */
export function step(s: SnakeState) {
  if (!s.alive) return;
  s.dir = s.queue.shift() ?? s.dir;
  const head = s.body[0];
  const next = { r: head.r + DIRS[s.dir].dr, c: head.c + DIRS[s.dir].dc };
  const eats = same(next, s.food);
  // the tail moves away this step unless the snake grows, so it isn't in the way
  const blockers = eats ? s.body : s.body.slice(0, -1);
  if (next.r < 0 || next.c < 0 || next.r >= SIZE || next.c >= SIZE || blockers.some((p) => same(p, next))) {
    s.alive = false;
    return;
  }
  s.body.unshift(next);
  if (eats) {
    s.score += 1;
    s.food = freeCell(s.body);
  } else s.body.pop();
}

/** Milliseconds between steps: a bit faster with every 5 points. */
export const speed = (score: number) => Math.max(75, 150 - Math.floor(score / 5) * 10);
