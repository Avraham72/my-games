import { useEffect, useRef, useState } from "react";
import type { GameProps } from "../types";
import { useFrame, useOnHide } from "../../lib/loop";
import { sounds, tone } from "../../lib/sound";
import { BRICK, Breaker, ROW_COLORS, VH, VW } from "./logic";

type Phase = "ready" | "playing" | "paused" | "over";

function render(canvas: HTMLCanvasElement, g: Breaker) {
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#102036";
  ctx.fillRect(0, 0, VW, VH);
  for (const k of g.bricks) {
    if (!k.alive) continue;
    ctx.fillStyle = ROW_COLORS[k.row];
    ctx.beginPath();
    ctx.roundRect(k.x, k.y, BRICK.w, BRICK.h, 4);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.3)";
    ctx.fillRect(k.x + 4, k.y + 3, BRICK.w - 8, 3);
  }
  const p = g.paddle;
  ctx.fillStyle = "#eef4ff";
  ctx.beginPath();
  ctx.roundRect(p.x - p.w / 2, p.y, p.w, p.h, 6);
  ctx.fill();
  ctx.fillStyle = "#ffd27a";
  ctx.beginPath();
  ctx.arc(g.ball.x, g.ball.y, g.ball.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#9fb3d1";
  ctx.font = "bold 16px system-ui, sans-serif";
  ctx.fillText("❤".repeat(Math.max(0, g.lives)), 10, 26);
  ctx.textAlign = "right";
  ctx.fillText(`שלב ${g.level}`, VW - 10, 26);
  ctx.textAlign = "left";
}

export default function Bricks({ onScore }: GameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [game] = useState(() => ({
    g: new Breaker(),
    keys: { left: false, right: false },
    reset() {
      this.g = new Breaker();
    },
    setKey(k: "left" | "right", down: boolean) {
      this.keys[k] = down;
    },
  }));
  const [phase, setPhase] = useState<Phase>("ready");

  useEffect(() => {
    if (canvasRef.current) render(canvasRef.current, game.g);
  }, [game, phase]);
  useFrame((dt) => {
    const g = game.g;
    if (game.keys.left) g.movePaddle(g.paddle.x - 420 * dt);
    if (game.keys.right) g.movePaddle(g.paddle.x + 420 * dt);
    const before = g.score;
    const ev = g.update(dt);
    if (ev === "brick") tone(700 + Math.random() * 200, 60, "square", 0.06);
    else if (ev === "paddle") tone(330, 50, "triangle", 0.1);
    else if (ev === "lost") sounds.bad();
    else if (ev === "level") sounds.win();
    if (g.score !== before) onScore(g.score);
    if (canvasRef.current) render(canvasRef.current, g);
    if (g.over) setPhase("over");
  }, phase === "playing");
  useOnHide(() => phase === "playing" && setPhase("paused"));

  // keys on a computer: arrows move, space launches
  useEffect(() => {
    const onKey = (e: KeyboardEvent, down: boolean) => {
      if (e.key === "ArrowLeft") game.setKey("left", down);
      else if (e.key === "ArrowRight") game.setKey("right", down);
      else if (e.key === " " && down) game.g.launch();
      else return;
      e.preventDefault();
    };
    const kd = (e: KeyboardEvent) => onKey(e, true);
    const ku = (e: KeyboardEvent) => onKey(e, false);
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    return () => {
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
    };
  }, [game]);

  // the finger anywhere on the board moves the paddle there; lifting it launches the ball
  const toWorld = (e: React.PointerEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return ((e.clientX - rect.left) / rect.width) * VW;
  };
  const onMove = (e: React.PointerEvent) => {
    if (phase !== "playing") return;
    if (e.pointerType === "mouse" || e.buttons || e.pointerType === "touch") game.g.movePaddle(toWorld(e));
  };

  const start = () => {
    if (phase !== "paused") {
      game.reset();
      onScore(0);
    }
    setPhase("playing");
  };

  return (
    <div className="game">
      <div
        className="board bricks"
        dir="ltr"
        onPointerDown={onMove}
        onPointerMove={onMove}
        onPointerUp={() => phase === "playing" && game.g.launch()}
      >
        <canvas ref={canvasRef} width={VW} height={VH} />
        {phase !== "playing" && (
          <div className="overlay">
            {phase === "over" && <div className="overlay-title">נגמרו הכדורים!</div>}
            {phase === "paused" && <div className="overlay-title">הפסקה</div>}
            {phase === "ready" && <div className="overlay-text">מזיזים את המחבט עם האצבע. משחררים כדי לשגר את הכדור. שוברים את כל הלבנים!</div>}
            <button className="btn" onClick={start}>
              {phase === "over" ? "עוד פעם" : phase === "paused" ? "להמשיך" : "התחל"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
