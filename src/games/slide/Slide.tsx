import { useCallback, useState } from "react";
import type { GameProps } from "../types";
import { useArrowKeys, type Dir } from "../../lib/controls";
import { sounds } from "../../lib/sound";
import { isSolved, N, shuffled, slide, slideDir, type Tiles } from "./logic";

export default function Slide({ onScore }: GameProps) {
  const [tiles, setTiles] = useState<Tiles>(shuffled);
  const [moves, setMoves] = useState(0);
  const won = isSolved(tiles);

  const apply = useCallback(
    (next: Tiles | null) => {
      if (!next || won) return;
      sounds.click();
      const m = moves + 1;
      setTiles(next);
      setMoves(m);
      if (isSolved(next)) {
        sounds.win();
        onScore(m);
      }
    },
    [moves, won, onScore],
  );
  const onDir = useCallback((d: Dir) => apply(slideDir(tiles, d)), [apply, tiles]);
  // tapping a tile moves it (a swipe on the board would also end on a tile and move it twice); keys on a computer
  useArrowKeys(onDir);

  const restart = () => {
    setTiles(shuffled());
    setMoves(0);
  };

  // each number is drawn at its cell, keyed by the number, so it slides
  const placed = tiles.map((v, cell) => ({ v, cell })).filter((x) => x.v !== 0).sort((a, b) => a.v - b.v);

  return (
    <div className="game">
      <div className="ttt-status">{won ? `סידרת! ${moves} מהלכים 🎉` : `מהלכים: ${moves}`}</div>
      <div className="board g2048 slide" dir="ltr">
        {placed.map(({ v, cell }) => (
          <button
            key={v}
            className={"tile slide-tile" + (v === cell + 1 ? " home" : "")}
            style={{ "--r": Math.floor(cell / N), "--c": cell % N } as React.CSSProperties}
            onClick={() => apply(slide(tiles, cell))}
          >
            {v}
          </button>
        ))}
      </div>
      <p className="hint">לוחצים על מספר בשורה או בטור של החור כדי להזיז אותו. מסדרים מ-1 עד 15.</p>
      <button className={won ? "btn" : "btn btn-ghost"} onClick={restart}>
        ערבוב חדש
      </button>
    </div>
  );
}
