import { useCallback, useEffect, useRef, useState } from "react";
import type { GameProps } from "../types";
import { useFrame, useOnHide } from "../../lib/loop";
import { sounds, tone } from "../../lib/sound";
import { GROUND, Runner, VH, VW } from "./logic";

type Phase = "ready" | "playing" | "over";

function render(canvas: HTMLCanvasElement, g: Runner) {
  const ctx = canvas.getContext("2d")!;
  const sky = ctx.createLinearGradient(0, 0, 0, VH);
  sky.addColorStop(0, "#5aa9ff");
  sky.addColorStop(1, "#bfe3ff");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VW, VH);
  ctx.fillStyle = "#fff6c7";
  ctx.beginPath();
  ctx.arc(340, 46, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  for (const c of g.clouds) {
    ctx.beginPath();
    ctx.arc(c.x, c.y, 14, 0, Math.PI * 2);
    ctx.arc(c.x + 16, c.y - 6, 17, 0, Math.PI * 2);
    ctx.arc(c.x + 34, c.y, 13, 0, Math.PI * 2);
    ctx.fill();
  }
  // ground with moving stripes
  ctx.fillStyle = "#4fd1a5";
  ctx.fillRect(0, GROUND, VW, VH - GROUND);
  ctx.fillStyle = "#2fa57f";
  const off = g.distance % 40;
  for (let x = -off; x < VW; x += 40) ctx.fillRect(x, GROUND + 14, 20, 5);
  ctx.fillStyle = "#0b1320";
  ctx.fillRect(0, GROUND, VW, 3);
  for (const o of g.obstacles) {
    if (o.kind === "box") {
      ctx.fillStyle = "#c98a4b";
      ctx.fillRect(o.x, GROUND - o.h, o.w, o.h);
      ctx.strokeStyle = "#0b1320";
      ctx.lineWidth = 3;
      ctx.strokeRect(o.x, GROUND - o.h, o.w, o.h);
      ctx.beginPath();
      ctx.moveTo(o.x, GROUND - o.h);
      ctx.lineTo(o.x + o.w, GROUND);
      ctx.stroke();
    } else {
      ctx.fillStyle = "#9b6bff";
      ctx.strokeStyle = "#0b1320";
      ctx.lineWidth = 3;
      const n = Math.round(o.w / 12);
      const w = o.w / n;
      ctx.beginPath();
      for (let k = 0; k < n; k++) {
        ctx.moveTo(o.x + k * w, GROUND);
        ctx.lineTo(o.x + k * w + w / 2, GROUND - o.h);
        ctx.lineTo(o.x + (k + 1) * w, GROUND);
      }
      ctx.fill();
      ctx.stroke();
    }
  }
  // the creature: an orange ball, stretched while in the air
  const s = g.size;
  const air = !g.onGround;
  const cx = g.x + s / 2;
  const cy = g.y + s / 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(air ? 0.9 : 1.05, air ? 1.1 : 0.95);
  ctx.fillStyle = "#ffb547";
  ctx.strokeStyle = "#0b1320";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, s / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(5, -4, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#0b1320";
  ctx.beginPath();
  ctx.arc(7, -4, g.over ? 1.5 : 3, 0, Math.PI * 2);
  ctx.fill();
  if (!air) {
    const leg = Math.sin(g.distance / 9) * 5;
    ctx.fillRect(-7 + leg, s / 2 - 2, 6, 5);
    ctx.fillRect(2 - leg, s / 2 - 2, 6, 5);
  }
  ctx.restore();
}

export default function Jumper({ onScore }: GameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [game] = useState(() => ({
    g: new Runner(),
    last: 0,
    reset() {
      this.g = new Runner();
      this.last = 0;
    },
    /** true once per new score, to report it without re-rendering on every frame */
    scoreChanged() {
      if (this.g.score === this.last) return false;
      this.last = this.g.score;
      return true;
    },
  }));
  const [phase, setPhase] = useState<Phase>("ready");

  useEffect(() => {
    if (canvasRef.current) render(canvasRef.current, game.g);
  }, [game, phase]);
  useFrame((dt) => {
    game.g.update(dt);
    if (canvasRef.current) render(canvasRef.current, game.g);
    if (game.scoreChanged()) {
      onScore(game.g.score);
      if (game.g.score % 50 === 0) tone(990, 90, "triangle", 0.1);
    }
    if (game.g.over) {
      sounds.bad();
      setPhase("over");
    }
  }, phase === "playing");
  useOnHide(() => phase === "playing" && setPhase("ready"));

  const jump = useCallback(() => {
    if (phase !== "playing") return;
    if (game.g.jump()) tone(600, 80, "square", 0.05);
  }, [phase, game]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "ArrowUp") {
        e.preventDefault();
        jump();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [jump]);

  const start = () => {
    if (game.g.over || game.g.distance === 0) {
      game.reset();
      onScore(0);
    }
    setPhase("playing");
  };

  return (
    <div className="game">
      <div className="board runner" dir="ltr" onPointerDown={jump}>
        <canvas ref={canvasRef} width={VW} height={VH} />
        {phase !== "playing" && (
          <div className="overlay">
            {phase === "over" && <div className="overlay-title">אאוץ'! {game.g.score} מטר</div>}
            {phase === "ready" && <div className="overlay-text">לוחצים על המסך כדי לקפוץ מעל הקופסאות והקוצים. ככל שרצים יותר - מהר יותר!</div>}
            <button className="btn" onClick={start}>
              {phase === "over" ? "עוד פעם" : game.g.distance > 0 ? "להמשיך" : "התחל"}
            </button>
          </div>
        )}
      </div>
      <button className="btn jump-btn" onPointerDown={jump}>
        קפיצה ⬆
      </button>
    </div>
  );
}
