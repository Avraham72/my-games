import { useEffect, useState } from "react";
import type { GameProps } from "../types";
import { sounds } from "../../lib/sound";
import { COLS, computerMove, drop, emptyBoard, landRow, other, result, type Board, type Disc } from "./logic";

// against the computer the player is green and the computer pink; the rounds take turns starting
type Mode = "easy" | "hard" | "two";
const MODES: { id: Mode; label: string }[] = [
  { id: "easy", label: "מחשב קל" },
  { id: "hard", label: "מחשב קשה" },
  { id: "two", label: "שני שחקנים" },
];
const CPU: Disc = "Y";
const NAME: Record<Disc, string> = { R: "הירוק", Y: "הוורוד" };

export default function Connect4({ onScore }: GameProps) {
  const [mode, setMode] = useState<Mode>("easy");
  const [board, setBoard] = useState<Board>(emptyBoard);
  const [starter, setStarter] = useState<Disc>("R");
  const [last, setLast] = useState(-1);
  const [tally, setTally] = useState({ R: 0, Y: 0, draw: 0 });
  // wins in a row against the computer (a draw keeps it, a loss ends it) - the game's score
  const [streak, setStreak] = useState(0);

  const res = result(board);
  const moves = board.filter(Boolean).length;
  const turn: Disc = moves % 2 === 0 ? starter : other(starter);
  const vsCpu = mode !== "two";
  const cpuTurn = vsCpu && !res && turn === CPU;

  useEffect(() => {
    if (!cpuTurn) return;
    const t = window.setTimeout(() => {
      const col = computerMove(board, CPU, mode as "easy" | "hard");
      setLast(landRow(board, col) * COLS + col);
      setBoard(drop(board, col, CPU)!);
      sounds.click();
    }, 500);
    return () => clearTimeout(t);
  }, [cpuTurn, board, mode]);

  // a finished round is counted once
  const [counted, setCounted] = useState<Board | null>(null);
  if (res && counted !== board) {
    setCounted(board);
    const key = res === "draw" ? "draw" : res.winner;
    setTally((t) => ({ ...t, [key]: t[key] + 1 }));
    if (vsCpu && res !== "draw") setStreak(res.winner === "R" ? streak + 1 : 0);
  }
  useEffect(() => {
    onScore(streak);
  }, [streak, onScore]);

  const play = (col: number) => {
    if (res || cpuTurn) return;
    const next = drop(board, col, turn);
    if (!next) return;
    sounds.click();
    setLast(landRow(board, col) * COLS + col);
    setBoard(next);
  };
  const nextRound = () => {
    setBoard(emptyBoard());
    setLast(-1);
    setStarter((s) => other(s));
  };
  const changeMode = (m: Mode) => {
    if (m === mode) return;
    setMode(m);
    setBoard(emptyBoard());
    setLast(-1);
    setStarter("R");
    setTally({ R: 0, Y: 0, draw: 0 });
    setStreak(0);
  };

  const status = res
    ? res === "draw"
      ? "תיקו!"
      : vsCpu
        ? res.winner === "R" ? "ניצחת! 🎉" : "המחשב ניצח"
        : `${NAME[res.winner]} ניצח! 🎉`
    : cpuTurn
      ? "המחשב חושב..."
      : vsCpu
        ? "תורך (ירוק)"
        : `התור של ${NAME[turn]}`;
  const winLine = res && res !== "draw" ? res.line : [];

  return (
    <div className="game">
      <div className="modes">
        {MODES.map((m) => (
          <button key={m.id} className={"mode" + (m.id === mode ? " on" : "")} onClick={() => changeMode(m.id)}>
            {m.label}
          </button>
        ))}
      </div>
      <div className="ttt-status">{status}</div>
      <div className="board c4" dir="ltr">
        {Array.from({ length: COLS }, (_, c) => (
          <button key={c} className="c4-col" onClick={() => play(c)} aria-label={`טור ${c + 1}`}>
            {Array.from({ length: board.length / COLS }, (_, r) => {
              const i = r * COLS + c;
              const d = board[i];
              return (
                <span key={r} className={"c4-hole" + (winLine.includes(i) ? " win" : "")}>
                  {d && <span className={"c4-disc " + d + (i === last ? " fall" : "")} style={{ "--row": r } as React.CSSProperties} />}
                </span>
              );
            })}
          </button>
        ))}
      </div>
      <div className="tally">
        <span className="R">{vsCpu ? "אתה" : "ירוק"}: {tally.R}</span>
        <span>תיקו: {tally.draw}</span>
        <span className="Y">{vsCpu ? "מחשב" : "ורוד"}: {tally.Y}</span>
      </div>
      {res && (
        <button className="btn" onClick={nextRound}>
          סיבוב חדש
        </button>
      )}
    </div>
  );
}
