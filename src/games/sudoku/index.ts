import type { GameInfo } from "../types";
import Sudoku from "./Sudoku";

const info: GameInfo = {
  id: "sudoku",
  name: "סודוקו קטן",
  description: "לוחות קטנים של 4×4 ו-6×6 - כל מספר פעם אחת",
  icon: "✏️",
  color: "#4fd1a5",
  unit: "לוחות",
  Component: Sudoku,
};

export default info;
