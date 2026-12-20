import { useCallback, useEffect, useRef, useState } from "react";
import type { GameProps } from "../types";
import { useArrowKeys, useSwipe, type Dir } from "../../lib/controls";
import { useFrame, useOnHide } from "../../lib/loop";
import { sounds } from "../../lib/sound";
import { Blocks, H, W } from "./logic";

type Phase = "ready" | "playing" | "paused" | "over";
const CELL = 24;

function cell(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string, alpha = 1) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x + 1, y + 1, size - 2, size - 2, size * 0.2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.25)";
  ctx.fillRect(x + size * 0.2, y + size * 0.15, size * 0.6, size * 0.12);
  ctx.globalAlpha = 1;
}

function render(canvas: HTMLCanvasElement, next: HTMLCanvasElement | null, g: Blocks) {
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#102036";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "#16294a";
  for (let c = 1; c < W; c++) {
    ctx.beginPath();
    ctx.moveTo(c * CELL, 0);
    ctx.lineTo(c * CELL, H * CELL);
    ctx.stroke();
  }
  g.grid.forEach((color, i) => color && cell(ctx, (i % W) * CELL, Math.floor(i / W) * CELL, CELL, color));
  if (!g.over) {
    const p = g.piece;
    const ghost = g.ghostRow();
    p.cells.forEach((row, dr) =>
      row.forEach((v, dc) => {
        if (!v) return;
        cell(ctx, (p.c + dc) * CELL, (ghost + dr) * CELL, CELL, p.color, 0.22);
        cell(ctx, (p.c + dc) * CELL, (p.r + dr) * CELL, CELL, p.color);
      }),
    );
  }
  if (next) {
    const n = next.getContext("2d")!;
    n.clearRect(0, 0, next.width, next.height);
    const s = g.nextShape();
    const size = 14;
    const ox = (next.width - s.cells[0].length * size) / 2;
    const oy = (next.height - s.cells.length * size) / 2;
    s.cells.forEach((row, r) => row.forEach((v, c) => v && cell(n, ox + c * size, oy + r * size, size, s.color)));
  }
}

export default function FallingBlocks({ onScore }: GameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nextRef = useRef<HTMLCanvasElement>(null);
  const [game] = useState(() => ({
    g: new Blocks(),
    reset() {
      this.g = new Blocks();
    },
  }));
  const [phase, setPhase] = useState<Phase>("ready");
  const [info, setInfo] = useState({ lines: 0, level: 1 });

  const redraw = useCallback(() => {
    if (canvasRef.current) render(canvasRef.current, nextRef.current, game.g);
  }, [game]);
  // shows the score and checks for the end after anything that changed the board
  const after = useCallback(
    (cleared: number) => {
      const g = game.g;
      if (cleared > 0) sounds.good();
      else if (cleared === 0) sounds.click();
      onScore(g.score);
      setInfo({ lines: g.lines, level: g.level });
      if (g.over) {
        sounds.bad();
        setPhase("over");
      }
      redraw();
    },
    [game, onScore, redraw],
  );

  useEffect(() => redraw(), [redraw, phase]);
  useFrame((dt) => {
    const cleared = game.g.update(dt);
    if (cleared >= 0) after(cleared);
    else redraw();
  }, phase === "playing");
  useOnHide(() => phase === "playing" && setPhase("paused"));

  const act = useCallback(
    (what: "left" | "right" | "rotate" | "down" | "drop") => {
      if (phase !== "playing") return;
      const g = game.g;
      if (what === "left") g.move(-1);
      else if (what === "right") g.move(1);
      else if (what === "rotate") g.rotate();
      else if (what === "down") {
        const c = g.down();
        if (c >= 0) return after(c);
      } else return after(g.hardDrop());
      redraw();
    },
    [phase, game, after, redraw],
  );
  const onDir = useCallback(
    (d: Dir) => act(d === "up" ? "rotate" : d),
    [act],
  );
  useArrowKeys(onDir);
  // a swipe moves one square for every 24 px; a tap turns the piece
  const swipe = useSwipe(onDir, true, () => act("rotate"));
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === " ") {
        e.preventDefault();
        act("drop");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [act]);

  const start = () => {
    if (phase === "over" || phase === "ready") {
      game.reset();
      onScore(0);
      setInfo({ lines: 0, level: 1 });
    }
    setPhase("playing");
  };

  return (
    <div className="game">
      <div className="blocks-info">
        <span>שורות: {info.lines}</span>
        <span>שלב: {info.level}</span>
        <span className="blocks-next">
          הבא: <canvas ref={nextRef} width={70} height={36} />
        </span>
      </div>
      <div className="board blocks" dir="ltr" {...swipe}>
        <canvas ref={canvasRef} width={W * CELL} height={H * CELL} />
        {phase !== "playing" && (
          <div className="overlay">
            {phase === "over" && <div className="overlay-title">נגמר!</div>}
            {phase === "paused" && <div className="overlay-title">הפסקה</div>}
            {phase === "ready" && <div className="overlay-text">ממלאים שורות שלמות כדי שייעלמו. לחיצה על הלוח מסובבת, החלקה מזיזה.</div>}
            <button className="btn" onClick={start}>
              {phase === "over" ? "עוד פעם" : phase === "paused" ? "להמשיך" : "התחל"}
            </button>
          </div>
        )}
      </div>
      <div className="blocks-pad" dir="ltr">
        <button className="pad-btn" onClick={() => act("left")} aria-label="שמאלה">◀</button>
        <button className="pad-btn" onClick={() => act("rotate")} aria-label="סיבוב">⟳</button>
        <button className="pad-btn" onClick={() => act("down")} aria-label="למטה">▼</button>
        <button className="pad-btn" onClick={() => act("drop")} aria-label="הפלה">⤓</button>
        <button className="pad-btn" onClick={() => act("right")} aria-label="ימינה">▶</button>
      </div>
    </div>
  );
}
