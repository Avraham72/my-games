import type { ComponentType } from "react";

/** What every game gets from the app. */
export type GameProps = {
  /**
   * Report the score. "high" games: whenever it changes (0 on a new round) - the app shows it live and keeps the best.
   * "low" games (moves, seconds): only once, when a round is won - the app keeps the smallest.
   */
  onScore: (score: number) => void;
};

/** One game's entry in the list (src/games/index.ts). */
export type GameInfo = {
  /** Fixed forever: the best score is saved under it. */
  id: string;
  /** Hebrew name on the home screen. */
  name: string;
  /** One short Hebrew line under the name. */
  description: string;
  /** Emoji shown on the card. */
  icon: string;
  /** The card's color. */
  color: string;
  /** Which score is the best: the highest (default) or the lowest (fewest moves, fastest time). */
  best?: "high" | "low";
  /** A short word after the best score, e.g. "מהלכים" or "שניות". */
  unit?: string;
  Component: ComponentType<GameProps>;
};
