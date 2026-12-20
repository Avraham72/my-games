import type { ComponentType } from "react";

/** What every game gets from the app. */
export type GameProps = {
  /** Report the score whenever it changes (0 on a new round). The app shows it and keeps the best. */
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
  Component: ComponentType<GameProps>;
};
