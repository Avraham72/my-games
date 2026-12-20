import type { GameInfo } from "../types";
import Mines from "./Mines";

const info: GameInfo = {
  id: "mines",
  name: "שדה מוקשים",
  description: "פותחים משבצות בלי לעלות על מוקש",
  icon: "💣",
  color: "#9fb3d1",
  best: "low",
  unit: "שניות",
  Component: Mines,
};

export default info;
