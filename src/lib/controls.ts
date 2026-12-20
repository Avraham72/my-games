// Shared controls for the games: swipes on the board and the arrow keys (+ WASD).
import { useEffect, useState } from "react";

export type Dir = "up" | "down" | "left" | "right";

export const DIRS: Record<Dir, { dr: number; dc: number }> = {
  up: { dr: -1, dc: 0 },
  down: { dr: 1, dc: 0 },
  left: { dr: 0, dc: -1 },
  right: { dr: 0, dc: 1 },
};

export const opposite = (a: Dir, b: Dir) => DIRS[a].dr === -DIRS[b].dr && DIRS[a].dc === -DIRS[b].dc;

const KEYS: Record<string, Dir> = {
  ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right",
  w: "up", s: "down", a: "left", d: "right", W: "up", S: "down", A: "left", D: "right",
};

/** Calls onDir for arrow keys / WASD while the component is shown. */
export function useArrowKeys(onDir: (d: Dir) => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const d = KEYS[e.key];
      if (!d) return;
      e.preventDefault();
      onDir(d);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onDir]);
}

/**
 * Pointer handlers that report a swipe direction. Spread them on the board, which needs
 * `touch-action: none` (the .board class has it) so the page doesn't scroll instead.
 * `continuous`: report a new direction during one long drag too (Snake), not only once per touch.
 */
export function useSwipe(onDir: (d: Dir) => void, continuous = false, onTap?: () => void) {
  // a plain object kept for the component's life, changed only in the handlers
  const [touch] = useState(() => ({
    x: 0,
    y: 0,
    active: false,
    /** a direction was reported during this touch (so lifting the finger isn't a tap) */
    moved: false,
    start(x: number, y: number, fresh = true) {
      this.x = x;
      this.y = y;
      this.active = true;
      if (fresh) this.moved = false;
    },
    markMoved() {
      this.moved = true;
    },
    stop() {
      this.active = false;
    },
  }));
  const MIN = 24;
  const check = (e: React.PointerEvent, end: boolean) => {
    if (!touch.active) return;
    const dx = e.clientX - touch.x;
    const dy = e.clientY - touch.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < MIN) {
      if (end) {
        if (!touch.moved) onTap?.();
        touch.stop();
      }
      return;
    }
    const d: Dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up";
    onDir(d);
    touch.markMoved();
    if (continuous && !end) touch.start(e.clientX, e.clientY, false);
    else touch.stop();
  };
  return {
    onPointerDown: (e: React.PointerEvent) => touch.start(e.clientX, e.clientY),
    onPointerMove: (e: React.PointerEvent) => check(e, false),
    onPointerUp: (e: React.PointerEvent) => check(e, true),
    onPointerCancel: () => touch.stop(),
  };
}
