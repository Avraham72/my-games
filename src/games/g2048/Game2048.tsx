import { useCallback, useEffect, useState } from "react";
import type { GameProps } from "../types";
import { useArrowKeys, useSwipe, type Dir } from "../../lib/controls";
import { canMove, GOAL, maxTile, move, N, newBoard, type Board } from "./logic";

// the round in progress stays on the phone, so leaving the game doesn't lose it
const SAVE = "my-games-2048-board";

function load(): Board {
  try {
    const b = JSON.parse(localStorage.getItem(SAVE) ?? "null") as Board | null;
    if (b && Array.isArray(b.tiles) && b.tiles.length) return b;
  } catch {
    /* a broken save: start over */
  }
  return newBoard();
}

// a color per value, original palette (warm to cool as the numbers grow)
const TILE_COLORS: Record<number, [string, string]> = {
  2: ["#e8f1ff", "#1d2b44"],
  4: ["#cfe3ff", "#1d2b44"],
  8: ["#ffd27a", "#3a2600"],
  16: ["#ffb547", "#3a2600"],
  32: ["#ff8e5e", "#fff"],
  64: ["#ff6b8b", "#fff"],
  128: ["#c77dff", "#fff"],
  256: ["#9b6bff", "#fff"],
  512: ["#5aa9ff", "#fff"],
  1024: ["#2fc6e0", "#fff"],
  2048: ["#4fd1a5", "#0b1320"],
};
const colorOf = (v: number) => TILE_COLORS[v] ?? ["#0b1320", "#ffd27a"];

export default function Game2048({ onScore }: GameProps) {
  const [board, setBoard] = useState(load);
  const [over, setOver] = useState(() => !canMove(board));
  // reached the goal: asked once whether to keep going
  const [wonShown, setWonShown] = useState(() => maxTile(board) >= GOAL);
  const won = !wonShown && maxTile(board) >= GOAL;

  useEffect(() => {
    onScore(board.score);
    localStorage.setItem(SAVE, JSON.stringify(board));
  }, [board, onScore]);

  const onDir = useCallback(
    (d: Dir) => {
      if (over || won) return;
      const next = move(board, d);
      if (!next) return;
      setBoard(next);
      if (!canMove(next)) setOver(true);
    },
    [board, over, won],
  );
  useArrowKeys(onDir);
  const swipe = useSwipe(onDir);

  const restart = () => {
    setBoard(newBoard());
    setOver(false);
    setWonShown(false);
  };

  return (
    <div className="game">
      <div className="board g2048" dir="ltr" {...swipe}>
        {Array.from({ length: N * N }, (_, i) => (
          <div key={i} className="cell" style={{ "--r": Math.floor(i / N), "--c": i % N } as React.CSSProperties} />
        ))}
        {board.tiles.map((t) => {
          const [bg, fg] = colorOf(t.value);
          return (
            <div
              key={t.id}
              className={"tile" + (t.gone ? " gone" : "")}
              style={{ "--r": t.r, "--c": t.c } as React.CSSProperties}
            >
              <div
                key={t.merged ? "m" + t.value : "t"}
                className={"tile-face" + (t.fresh ? " fresh" : "") + (t.merged ? " merged" : "")}
                style={{ background: bg, color: fg, fontSize: t.value >= 1024 ? "7cqw" : t.value >= 128 ? "8.5cqw" : "10.5cqw" }}
              >
                {t.value}
              </div>
            </div>
          );
        })}
        {(over || won) && (
          <div className="overlay">
            <div className="overlay-title">{won ? "הגעתם ל-2048! 🎉" : "אין יותר מהלכים"}</div>
            {won && (
              <button className="btn" onClick={() => setWonShown(true)}>
                להמשיך לשחק
              </button>
            )}
            <button className={won ? "btn btn-ghost" : "btn"} onClick={restart}>
              משחק חדש
            </button>
          </div>
        )}
      </div>
      <p className="hint">מחליקים לכל כיוון. שני מספרים שווים שנפגשים מתחברים.</p>
      <button className="btn btn-ghost" onClick={restart}>
        משחק חדש
      </button>
    </div>
  );
}
