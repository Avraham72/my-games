// The list of games on the home screen, in this order.
// A new game: a folder src/games/<name>/ whose index.ts exports a GameInfo, then add it here.
import type { GameInfo } from "./types";
import snake from "./snake";
import g2048 from "./g2048";
import tictactoe from "./tictactoe";

export const GAMES: GameInfo[] = [snake, g2048, tictactoe];
