import { useState } from "react";
import type { GameProps } from "../types";
import { useSeconds } from "../../lib/loop";
import { sounds } from "../../lib/sound";
import { question, ROUND_SECONDS, type Question } from "./logic";

type Phase = "ready" | "playing" | "over";

export default function QuickMath({ onScore }: GameProps) {
  const [phase, setPhase] = useState<Phase>("ready");
  const [left, setLeft] = useState(ROUND_SECONDS);
  const [correct, setCorrect] = useState(0);
  const [q, setQ] = useState<Question>(() => question(0));
  // the last answer: shown green / red for a moment
  const [flash, setFlash] = useState<{ value: number; ok: boolean } | null>(null);

  useSeconds(phase === "playing", () => {
    if (left <= 1) {
      setLeft(0);
      setPhase("over");
      sounds.win();
    } else setLeft(left - 1);
  });

  const start = () => {
    setCorrect(0);
    onScore(0);
    setLeft(ROUND_SECONDS);
    setQ(question(0));
    setFlash(null);
    setPhase("playing");
  };
  const answer = (v: number) => {
    if (phase !== "playing" || flash) return;
    const ok = v === q.answer;
    setFlash({ value: v, ok });
    if (ok) {
      sounds.good();
      const n = correct + 1;
      setCorrect(n);
      onScore(n);
    } else sounds.bad();
    // a wrong answer shows the right one a little longer
    window.setTimeout(() => {
      setFlash(null);
      setQ(question(ok ? correct + 1 : correct, q.text));
    }, ok ? 250 : 900);
  };

  return (
    <div className="game">
      <div className="timebar">
        <div className="timebar-fill" style={{ width: `${(left / ROUND_SECONDS) * 100}%` }} />
        <span>⏱️ {left}</span>
      </div>
      <div className="board math">
        {phase === "playing" ? (
          <>
            <div className="math-q" dir="ltr">
              {q.text} = ?
            </div>
            <div className="math-choices" dir="ltr">
              {q.choices.map((v) => (
                <button
                  key={v}
                  className={
                    "math-choice" +
                    (flash && v === q.answer ? " right" : "") +
                    (flash && !flash.ok && v === flash.value ? " wrong" : "")
                  }
                  onClick={() => answer(v)}
                >
                  {v}
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="overlay">
            {phase === "over" && <div className="overlay-title">{correct} תשובות נכונות! 🎉</div>}
            {phase === "ready" && <div className="overlay-text">כמה תרגילים תפתרו בדקה? התרגילים נהיים קשים יותר ככל שמצליחים.</div>}
            <button className="btn" onClick={start}>
              {phase === "over" ? "עוד פעם" : "התחל"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
