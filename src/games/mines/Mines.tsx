import { useState } from "react";
import type { GameProps } from "../types";
import { useSeconds } from "../../lib/loop";
import { sounds } from "../../lib/sound";
import { chord, dig, flagsLeft, isWon, newField, toggleFlag, W, type Field } from "./logic";

const NUM_COLORS = ["", "#5aa9ff", "#4fd1a5", "#ff6b8b", "#c77dff", "#ffb547", "#2fc6e0", "#eef4ff", "#9fb3d1"];

export default function Mines({ onScore }: GameProps) {
  const [field, setField] = useState<Field>(newField);
  const [flagMode, setFlagMode] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const won = isWon(field);
  const playing = field.placed && !field.lost && !won;
  useSeconds(playing, () => setSeconds((s) => s + 1));

  const update = (next: Field) => {
    if (next === field) return;
    setField(next);
    if (next.lost) sounds.bad();
    else if (isWon(next)) {
      sounds.win();
      onScore(Math.max(1, seconds));
    } else sounds.click();
  };
  const tap = (i: number) => {
    if (field.lost || won) return;
    const cell = field.cells[i];
    if (cell.open) update(chord(field, i));
    else if (flagMode) update(toggleFlag(field, i));
    else update(dig(field, i));
  };
  const flag = (e: React.MouseEvent, i: number) => {
    e.preventDefault();
    update(toggleFlag(field, i));
  };
  const restart = () => {
    setField(newField());
    setSeconds(0);
  };

  const status = field.lost ? "בום! 💥" : won ? `ניקית את השדה ב-${seconds} שניות! 🎉` : `🚩 ${flagsLeft(field)}   ⏱️ ${seconds}`;

  return (
    <div className="game">
      <div className="ttt-status">{status}</div>
      <div className="board mines" dir="ltr" style={{ "--w": W } as React.CSSProperties}>
        {field.cells.map((c, i) => (
          <button
            key={i}
            className={"mine-cell" + (c.open ? " open" : "") + (c.open && c.mine ? " boom" : "")}
            onClick={() => tap(i)}
            onContextMenu={(e) => flag(e, i)}
          >
            {c.open ? (c.mine ? "💣" : c.n ? <span style={{ color: NUM_COLORS[c.n] }}>{c.n}</span> : "") : c.flag ? "🚩" : ""}
          </button>
        ))}
      </div>
      <div className="modes">
        <button className={"mode" + (!flagMode ? " on" : "")} onClick={() => setFlagMode(false)}>
          ⛏️ חפירה
        </button>
        <button className={"mode" + (flagMode ? " on" : "")} onClick={() => setFlagMode(true)}>
          🚩 דגל
        </button>
      </div>
      <p className="hint">המספר אומר כמה מוקשים נוגעים במשבצת. מסמנים מוקש בדגל, ופותחים את כל השאר. הלחיצה הראשונה תמיד בטוחה.</p>
      <button className={field.lost || won ? "btn" : "btn btn-ghost"} onClick={restart}>
        משחק חדש
      </button>
    </div>
  );
}
