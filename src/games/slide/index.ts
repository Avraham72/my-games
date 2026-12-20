import type { GameInfo } from "../types";
import Slide from "./Slide";

const info: GameInfo = {
  id: "slide",
  name: "פאזל הזזה",
  description: "מזיזים את המספרים עד שהם מסודרים מ-1 עד 15",
  icon: "🧩",
  color: "#2fc6e0",
  best: "low",
  unit: "מהלכים",
  Component: Slide,
};

export default info;
