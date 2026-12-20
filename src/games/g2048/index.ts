import type { GameInfo } from "../types";
import Game2048 from "./Game2048";

const info: GameInfo = {
  id: "2048",
  name: "2048",
  description: "מחברים מספרים שווים עד שמגיעים ל-2048",
  icon: "🔢",
  color: "#ffb547",
  Component: Game2048,
};

export default info;
