import { useState } from "react";
import type { GameProps } from "../types";
import { sounds } from "../../lib/sound";

// 8 pairs on a 4x4 board; a "move" is turning two cards
const SYMBOLS = ["🐶", "🐱", "🦊", "🐸", "🐵", "🦁", "🐼", "🐙", "🦋", "🐢", "🍓", "🍉", "🌻", "🚀", "⭐", "🎈"];

type Card = { id: number; sym: string; matched: boolean };

function shuffle<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

function newDeck(): Card[] {
  const syms = shuffle(SYMBOLS).slice(0, 8);
  return shuffle([...syms, ...syms]).map((sym, id) => ({ id, sym, matched: false }));
}

export default function Memory({ onScore }: GameProps) {
  const [cards, setCards] = useState(newDeck);
  const [open, setOpen] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const won = cards.every((c) => c.matched);

  const flip = (i: number) => {
    if (open.length === 2 || open.includes(i) || cards[i].matched) return;
    sounds.click();
    if (open.length === 0) {
      setOpen([i]);
      return;
    }
    const first = open[0];
    const m = moves + 1;
    setMoves(m);
    if (cards[first].sym === cards[i].sym) {
      const next = cards.map((c, k) => (k === first || k === i ? { ...c, matched: true } : c));
      setCards(next);
      setOpen([]);
      if (next.every((c) => c.matched)) {
        sounds.win();
        onScore(m);
      } else sounds.good();
      return;
    }
    // not a pair: show both for a moment, then turn them back
    setOpen([first, i]);
    window.setTimeout(() => setOpen([]), 850);
  };

  const restart = () => {
    setCards(newDeck());
    setOpen([]);
    setMoves(0);
  };

  return (
    <div className="game">
      <div className="ttt-status">{won ? `כל הכבוד! ${moves} מהלכים 🎉` : `מהלכים: ${moves}`}</div>
      <div className="board memory" dir="ltr">
        {cards.map((c, i) => {
          const up = c.matched || open.includes(i);
          return (
            <button key={c.id} className={"mem-card" + (up ? " up" : "") + (c.matched ? " done" : "")} onClick={() => flip(i)}>
              <span className="mem-inner">
                <span className="mem-back">?</span>
                <span className="mem-front">{c.sym}</span>
              </span>
            </button>
          );
        })}
      </div>
      <p className="hint">הופכים שני קלפים. אם הם זהים - הם נשארים פתוחים. כמה שפחות מהלכים!</p>
      <button className={won ? "btn" : "btn btn-ghost"} onClick={restart}>
        משחק חדש
      </button>
    </div>
  );
}
