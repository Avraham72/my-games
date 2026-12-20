import type { GameInfo } from "../types";
import Simon from "./Simon";

const info: GameInfo = {
  id: "simon",
  name: "רצף צבעים",
  description: "זוכרים רצף של צבעים וצלילים שהולך ומתארך",
  icon: "🎵",
  color: "#5aa9ff",
  Component: Simon,
};

export default info;
