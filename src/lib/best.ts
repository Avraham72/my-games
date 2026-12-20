// Best score per game, kept on this phone only (localStorage). 0 = no score yet.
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

/** Saves the score if it beats the best (higher, or lower for "low" games); returns the best after it. */
export function saveBest(gameId: string, score: number, mode: "high" | "low" = "high"): number {
  const scores = all();
  const old = scores[gameId] ?? 0;
  const best = mode === "high" ? Math.max(old, score) : score > 0 && (old === 0 || score < old) ? score : old;
  if (best !== old) {
    scores[gameId] = best;
    localStorage.setItem(KEY, JSON.stringify(scores));
  }
  return best;
}
