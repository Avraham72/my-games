// Quick math, no React: exercises that get harder as the player answers more of them correctly.
export type Question = { text: string; answer: number; choices: number[] };

const rnd = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));

/** The exercise for a stage: 0-2 adding and taking away up to 10, then up to 20, the times tables, up to 100. */
function make(stage: number): { text: string; answer: number } {
  const kind = Math.min(stage, 6);
  if (kind === 0) {
    const a = rnd(1, 5), b = rnd(1, 5);
    return { text: `${a} + ${b}`, answer: a + b };
  }
  if (kind === 1) {
    const a = rnd(2, 10), b = rnd(1, a);
    return Math.random() < 0.5 ? { text: `${a} - ${b}`, answer: a - b } : { text: `${b} + ${a - b}`, answer: a };
  }
  if (kind === 2) {
    const a = rnd(5, 20), b = rnd(1, Math.min(a, 10));
    return Math.random() < 0.5 ? { text: `${a} - ${b}`, answer: a - b } : { text: `${a - b} + ${b}`, answer: a };
  }
  if (kind === 3) {
    const a = rnd(2, 5), b = rnd(1, 10);
    return { text: `${a} × ${b}`, answer: a * b };
  }
  if (kind === 4) {
    const a = rnd(2, 10), b = rnd(2, 10);
    return { text: `${a} × ${b}`, answer: a * b };
  }
  if (kind === 5) {
    const a = rnd(2, 10), b = rnd(2, 10);
    return { text: `${a * b} ÷ ${a}`, answer: b };
  }
  const a = rnd(10, 99), b = rnd(10, 99);
  return Math.random() < 0.5 || a < b ? { text: `${a} + ${b}`, answer: a + b } : { text: `${a} - ${b}`, answer: a - b };
}

/** A question with 4 different answers to choose from, the right one among them (never the same as `prev`). */
export function question(correct: number, prev = ""): Question {
  let made = make(Math.floor(correct / 5)); // a new stage every 5 right answers
  for (let k = 0; k < 10 && made.text === prev; k++) made = make(Math.floor(correct / 5));
  const { text, answer } = made;
  const choices = new Set([answer]);
  while (choices.size < 4) {
    const wrong = answer + rnd(-5, 5);
    if (wrong >= 0) choices.add(wrong);
  }
  return { text, answer, choices: [...choices].sort(() => Math.random() - 0.5) };
}

export const ROUND_SECONDS = 60;
