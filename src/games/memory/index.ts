import type { GameInfo } from "../types";
import Memory from "./Memory";

const info: GameInfo = {
  id: "memory",
  name: "זוגות",
  description: "הופכים קלפים ומוצאים את הזוגות",
  icon: "🃏",
  color: "#c77dff",
  best: "low",
  unit: "מהלכים",
  Component: Memory,
};

export default info;
