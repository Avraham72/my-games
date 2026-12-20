import { useEffect, useState } from "react";
import type { GameProps } from "../types";
import { sounds } from "../../lib/sound";
import { boxOf, conflicts, isDone, newPuzzle, type Grid, type Size } from "./logic";

// the score is how many boards were solved on this phone, kept here
const SOLVED_KEY = "my-games-sudoku-solved";
const loadSolved = () => Number(localStorage.getItem(SOLVED_KEY)) || 0;

type Round = { size: Size; given: Grid; grid: Grid };
const newRound = (size: Size): Round => {
  const { puzzle } = newPuzzle(size);
  return { size, given: puzzle, grid: [...puzzle] };
};

export default function Sudoku({ onScore }: GameProps) {
  const [round, setRound] = useState<Round>(() => newRound(4));
  const [sel, setSel] = useState<number | null>(null);
  const [solved, setSolved] = useState(loadSolved);
  const { size, given, grid } = round;
  const done = isDone(size, grid);
  const bad = conflicts(size, grid);
  const { h, w } = boxOf(size);

  useEffect(() => {
    onScore(solved);
  }, [solved, onScore]);

  const put = (v: number) => {
    if (sel === null || given[sel] || done) return;
    const next = [...grid];
    next[sel] = v;
    setRound({ ...round, grid: next });
    sounds.click();
    if (isDone(size, next)) {
      sounds.win();
      const n = solved + 1;
      localStorage.setItem(SOLVED_KEY, String(n));
      setSolved(n);
    }
  };
  const start = (s: Size) => {
    setRound(newRound(s));
    setSel(null);
  };

  return (
    <div className="game">
      <div className="modes">
        <button className={"mode" + (size === 4 ? " on" : "")} onClick={() => start(4)}>
          קטן 4×4
        </button>
        <button className={"mode" + (size === 6 ? " on" : "")} onClick={() => start(6)}>
          גדול 6×6
        </button>
      </div>
      <div className="ttt-status">{done ? "פתרת! 🎉" : `לוחות שפתרת: ${solved}`}</div>
      <div className="board sudoku" dir="ltr" style={{ "--n": size } as React.CSSProperties}>
        {grid.map((v, i) => {
          const r = Math.floor(i / size);
          const c = i % size;
          const cls = [
            "su-cell",
            given[i] ? "given" : "",
            i === sel ? "sel" : "",
            bad.has(i) ? "bad" : "",
            c % w === w - 1 && c < size - 1 ? "edge-r" : "",
            r % h === h - 1 && r < size - 1 ? "edge-b" : "",
          ].join(" ");
          return (
            <button key={i} className={cls} onClick={() => setSel(i)}>
              {v || ""}
            </button>
          );
        })}
      </div>
      <div className="numpad" dir="ltr">
        {Array.from({ length: size }, (_, k) => (
          <button key={k} className="num-btn" onClick={() => put(k + 1)}>
            {k + 1}
          </button>
        ))}
        <button className="num-btn" onClick={() => put(0)} aria-label="מחיקה">
          ⌫
        </button>
      </div>
      <p className="hint">בכל שורה, בכל טור ובכל ריבוע מודגש - כל מספר פעם אחת. בוחרים משבצת ואז מספר.</p>
      <button className={done ? "btn" : "btn btn-ghost"} onClick={() => start(size)}>
        לוח חדש
      </button>
    </div>
  );
}
