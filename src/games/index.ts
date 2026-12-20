// The list of games on the home screen, in this order.
// A new game: a folder src/games/<name>/ whose index.ts exports a GameInfo, then add it here.
import type { GameInfo } from "./types";
import snake from "./snake";
import g2048 from "./g2048";
import tictactoe from "./tictactoe";
import memory from "./memory";
import connect4 from "./connect4";
import mines from "./mines";
import simon from "./simon";
import blocks from "./blocks";
import runner from "./runner";
import bricks from "./bricks";
import slide from "./slide";
import sudoku from "./sudoku";
import math from "./math";

export const GAMES: GameInfo[] = [snake, g2048, tictactoe, memory, connect4, mines, simon, blocks, runner, bricks, slide, sudoku, math];
