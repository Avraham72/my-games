// Best score per game, kept on this phone only (localStorage).
const KEY = "my-games-best";

function all(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Record<string, number>;
  } catch {
    return {};
  }
}

export function getBest(gameId: string): number {
  return all()[gameId] ?? 0;
}

/** Saves the score if it beats the best; returns the best after it. */
export function saveBest(gameId: string, score: number): number {
  const scores = all();
  const best = Math.max(scores[gameId] ?? 0, score);
  if (best !== scores[gameId]) {
    scores[gameId] = best;
    localStorage.setItem(KEY, JSON.stringify(scores));
  }
  return best;
}
