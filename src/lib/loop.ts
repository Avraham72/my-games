// The animation loop for the moving games (blocks, jumper, bricks).
import { useEffect, useEffectEvent } from "react";

/** Calls onFrame(dt in seconds, capped at 0.05) on every screen frame while `running`. */
export function useFrame(onFrame: (dt: number) => void, running: boolean) {
  const frame = useEffectEvent(onFrame);
  useEffect(() => {
    if (!running) return;
    let id = 0;
    let last = performance.now();
    const loop = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      frame(dt);
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [running]);
}

/** Calls onHide when the app goes to the background (to pause a game). */
export function useOnHide(onHide: () => void) {
  const hide = useEffectEvent(onHide);
  useEffect(() => {
    const on = () => {
      if (document.hidden) hide();
    };
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, []);
}

/** A timer that counts whole seconds while `running` (for the timed games). */
export function useSeconds(running: boolean, onSecond: () => void) {
  const tick = useEffectEvent(onSecond);
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => tick(), 1000);
    return () => clearInterval(id);
  }, [running]);
}
