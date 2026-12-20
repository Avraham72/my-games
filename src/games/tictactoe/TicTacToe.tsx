import { useEffect, useState } from "react";
import type { GameProps } from "../types";
import { computerMove, emptyBoard, result, type Board, type Mark } from "./logic";

// against the computer the player is always X and the computer O; the rounds take turns starting
type Mode = "easy" | "hard" | "two";
const MODES: { id: Mode; label: string }[] = [
  { id: "easy", label: "מחשב קל" },
  { id: "hard", label: "מחשב קשה" },
  { id: "two", label: "שני שחקנים" },
];
const CPU: Mark = "O";

export default function TicTacToe({ onScore }: GameProps) {
  const [mode, setMode] = useState<Mode>("easy");
  const [board, setBoard] = useState<Board>(emptyBoard);
  const [starter, setStarter] = useState<Mark>("X");
  const [tally, setTally] = useState({ X: 0, O: 0, draw: 0 });
  // wins in a row against the computer (a draw keeps it, a loss ends it) - the game's score
  const [streak, setStreak] = useState(0);

  const res = result(board);
  const moves = board.filter(Boolean).length;
  const turn: Mark = moves % 2 === 0 ? starter : starter === "X" ? "O" : "X";
  const vsCpu = mode !== "two";
  const cpuTurn = vsCpu && !res && turn === CPU;

  // the computer answers after a short pause
  useEffect(() => {
    if (!cpuTurn) return;
    const t = window.setTimeout(() => {
      setBoard((b) => {
        const nb = [...b];
        nb[computerMove(b, CPU, mode as "easy" | "hard")] = CPU;
        return nb;
      });
    }, 450);
    return () => clearTimeout(t);
  }, [cpuTurn, board, mode]);

  // a finished round is counted once
  const [counted, setCounted] = useState<Board | null>(null);
  if (res && counted !== board) {
    setCounted(board);
    const key = res === "draw" ? "draw" : res.winner;
    setTally((t) => ({ ...t, [key]: t[key] + 1 }));
    if (vsCpu && res !== "draw") setStreak(res.winner === "X" ? streak + 1 : 0);
  }
  useEffect(() => {
    onScore(streak);
  }, [streak, onScore]);

  const play = (i: number) => {
    if (board[i] || res || cpuTurn) return;
    const nb = [...board];
    nb[i] = turn;
    setBoard(nb);
  };
  const nextRound = () => {
    setBoard(emptyBoard());
    setStarter((s) => (s === "X" ? "O" : "X"));
  };
  const changeMode = (m: Mode) => {
    if (m === mode) return;
    setMode(m);
    setBoard(emptyBoard());
    setStarter("X");
    setTally({ X: 0, O: 0, draw: 0 });
    setStreak(0);
  };

  const status = res
    ? res === "draw"
      ? "תיקו!"
      : vsCpu
        ? res.winner === "X" ? "ניצחת! 🎉" : "המחשב ניצח"
        : `${res.winner} ניצח! 🎉`
    : cpuTurn
      ? "המחשב חושב..."
      : vsCpu
        ? "תורך (X)"
        : `התור של ${turn}`;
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
      <div className="board ttt" dir="ltr">
        {board.map((v, i) => (
          <button
            key={i}
            className={"ttt-cell" + (winLine.includes(i) ? " win" : "")}
            onClick={() => play(i)}
            aria-label={v ?? "ריק"}
          >
            {v && <span className={"ttt-mark " + v}>{v === "X" ? "✕" : "◯"}</span>}
          </button>
        ))}
      </div>
      <div className="tally">
        <span className="X">{vsCpu ? "אתה" : "X"}: {tally.X}</span>
        <span>תיקו: {tally.draw}</span>
        <span className="O">{vsCpu ? "מחשב" : "O"}: {tally.O}</span>
      </div>
      {vsCpu && <p className="hint">השיא: הכי הרבה ניצחונות ברצף נגד המחשב (תיקו לא שובר את הרצף).</p>}
      {res && (
        <button className="btn" onClick={nextRound}>
          סיבוב חדש
        </button>
      )}
    </div>
  );
}
