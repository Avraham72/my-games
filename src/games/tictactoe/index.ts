import type { GameInfo } from "../types";
import TicTacToe from "./TicTacToe";

const info: GameInfo = {
  id: "tictactoe",
  name: "איקס עיגול",
  description: "שלושה בשורה מנצחים - נגד המחשב או נגד חבר",
  icon: "❌",
  color: "#ff6b8b",
  Component: TicTacToe,
};

export default info;
