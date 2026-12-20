import { useEffect, useState } from "react";
import type { GameProps } from "../types";
import { sounds, tone } from "../../lib/sound";

// four pads, each with its own color and note; the sequence grows by one each round
const PADS = [
  { color: "#c77dff", note: 262 },
  { color: "#ff8e5e", note: 330 },
  { color: "#2fc6e0", note: 392 },
  { color: "#ff6b8b", note: 523 },
];
type Phase = "ready" | "showing" | "input" | "over";
const randPad = () => Math.floor(Math.random() * PADS.length);

export default function Simon({ onScore }: GameProps) {
  const [phase, setPhase] = useState<Phase>("ready");
  const [seq, setSeq] = useState<number[]>([]);
  const [pos, setPos] = useState(0);
  const [lit, setLit] = useState<number | null>(null);

  // plays the sequence: each pad lights with its note, a little faster as it grows
  useEffect(() => {
    if (phase !== "showing") return;
    const on = Math.max(220, 520 - seq.length * 20);
    const timers: number[] = [];
    seq.forEach((p, k) => {
      timers.push(
        window.setTimeout(() => {
          setLit(p);
          tone(PADS[p].note, on * 0.9, "triangle");
        }, 600 + k * (on + 150)),
      );
      timers.push(window.setTimeout(() => setLit(null), 600 + k * (on + 150) + on));
    });
    timers.push(
      window.setTimeout(() => {
        setPos(0);
        setPhase("input");
      }, 600 + seq.length * (on + 150)),
    );
    return () => timers.forEach(clearTimeout);
  }, [phase, seq]);

  const start = () => {
    onScore(0);
    setSeq([randPad()]);
    setPhase("showing");
  };
  const press = (p: number) => {
    if (phase !== "input") return;
    setLit(p);
    window.setTimeout(() => setLit((l) => (l === p ? null : l)), 200);
    if (p !== seq[pos]) {
      sounds.bad();
      setPhase("over");
      return;
    }
    tone(PADS[p].note, 200, "triangle");
    if (pos + 1 < seq.length) {
      setPos(pos + 1);
      return;
    }
    // the whole sequence was right: a point, and one more pad
    onScore(seq.length);
    setSeq([...seq, randPad()]);
    setPhase("showing");
  };

  const status =
    phase === "showing" ? "מסתכלים ומקשיבים..." : phase === "input" ? `תורכם! (${pos + 1}/${seq.length})` : phase === "over" ? `טעות! הגעתם ל-${seq.length - 1}` : "";

  return (
    <div className="game">
      <div className="ttt-status">{status}</div>
      <div className="board simon" dir="ltr">
        {PADS.map((pad, p) => (
          <button
            key={p}
            className={"simon-pad" + (lit === p ? " lit" : "")}
            style={{ "--pad": pad.color } as React.CSSProperties}
            onPointerDown={() => press(p)}
            aria-label={`צבע ${p + 1}`}
          />
        ))}
        {(phase === "ready" || phase === "over") && (
          <div className="overlay">
            {phase === "ready" && <div className="overlay-text">זוכרים את סדר הצבעים ולוחצים עליהם באותו סדר. בכל סיבוב מתווסף עוד צבע.</div>}
            <button className="btn" onClick={start}>
              {phase === "over" ? "עוד פעם" : "התחל"}
            </button>
          </div>
        )}
      </div>
      <p className="hint">כדאי להפעיל את הקול 🔊</p>
    </div>
  );
}
