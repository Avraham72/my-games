import { useCallback, useEffect, useRef, useState } from "react";
import type { GameProps } from "../types";
import { useArrowKeys, useSwipe, type Dir } from "../../lib/controls";
import { newSnake, SIZE, speed, step, turn, type SnakeState } from "./logic";

type Phase = "ready" | "playing" | "over";

const COLORS = { bg: "#13243b", grid: "#182c47", body: "#4fd1a5", head: "#8ff0cb", food: "#ff6b8b", eye: "#0b1320" };

function draw(canvas: HTMLCanvasElement, s: SnakeState) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const cell = canvas.width / SIZE;
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = COLORS.grid;
  for (let r = 0; r < SIZE; r++) for (let c = (r % 2); c < SIZE; c += 2) ctx.fillRect(c * cell, r * cell, cell, cell);
  // food: a round berry
  ctx.fillStyle = COLORS.food;
  ctx.beginPath();
  ctx.arc((s.food.c + 0.5) * cell, (s.food.r + 0.5) * cell, cell * 0.38, 0, Math.PI * 2);
  ctx.fill();
  s.body.forEach((p, i) => {
    ctx.fillStyle = i === 0 ? COLORS.head : COLORS.body;
    const pad = cell * 0.08;
    ctx.beginPath();
    ctx.roundRect(p.c * cell + pad, p.r * cell + pad, cell - pad * 2, cell - pad * 2, cell * 0.3);
    ctx.fill();
  });
  const h = s.body[0];
  ctx.fillStyle = COLORS.eye;
  ctx.beginPath();
  ctx.arc((h.c + 0.5) * cell, (h.r + 0.5) * cell, cell * 0.12, 0, Math.PI * 2);
  ctx.fill();
}

export default function Snake({ onScore }: GameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // the round's state lives in a plain object (changed by the loop, not by React renders)
  const [game] = useState(() => ({
    s: newSnake(),
    reset() {
      this.s = newSnake();
    },
  }));
  const [phase, setPhase] = useState<Phase>("ready");

  // draw once at the start and after a reset
  useEffect(() => {
    if (canvasRef.current) draw(canvasRef.current, game.s);
  }, [game, phase]);

  // the game loop, only while playing; the step time shortens as the score grows
  useEffect(() => {
    if (phase !== "playing") return;
    let timer = 0;
    const tick = () => {
      const before = game.s.score;
      step(game.s);
      if (canvasRef.current) draw(canvasRef.current, game.s);
      if (game.s.score !== before) onScore(game.s.score);
      if (!game.s.alive) {
        setPhase("over");
        return;
      }
      timer = window.setTimeout(tick, speed(game.s.score));
    };
    timer = window.setTimeout(tick, speed(game.s.score));
    // leaving the app (or the tab) pauses the game
    const onHide = () => {
      if (document.hidden) setPhase("ready");
    };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [phase, game, onScore]);

  const start = useCallback(() => {
    if (!game.s.alive) {
      game.reset();
      onScore(0);
    }
    setPhase("playing");
  }, [game, onScore]);

  const onDir = useCallback(
    (d: Dir) => {
      if (phase === "over") return;
      turn(game.s, d);
      if (phase === "ready") setPhase("playing");
    },
    [game, phase],
  );
  useArrowKeys(onDir);
  const swipe = useSwipe(onDir, true);

  return (
    <div className="game">
      <div className="board" dir="ltr" {...swipe}>
        <canvas ref={canvasRef} width={SIZE * 24} height={SIZE * 24} className="snake-canvas" />
        {phase !== "playing" && (
          <div className="overlay">
            {phase === "over" && <div className="overlay-title">נגמר!</div>}
            {phase === "ready" && <div className="overlay-text">החליקו על הלוח או לחצו על החצים כדי לפנות</div>}
            <button className="btn" onClick={start}>
              {phase === "over" ? "עוד פעם" : "התחל"}
            </button>
          </div>
        )}
      </div>
      <div className="pad" dir="ltr">
        <button className="pad-btn up" onClick={() => onDir("up")} aria-label="למעלה">▲</button>
        <button className="pad-btn left" onClick={() => onDir("left")} aria-label="שמאלה">◀</button>
        <button className="pad-btn right" onClick={() => onDir("right")} aria-label="ימינה">▶</button>
        <button className="pad-btn down" onClick={() => onDir("down")} aria-label="למטה">▼</button>
      </div>
    </div>
  );
}
