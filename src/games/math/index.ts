import type { GameInfo } from "../types";
import QuickMath from "./QuickMath";

const info: GameInfo = {
  id: "math",
  name: "חשבון מהיר",
  description: "כמה תרגילים פותרים בדקה אחת?",
  icon: "➗",
  color: "#ffd27a",
  Component: QuickMath,
};

export default info;
