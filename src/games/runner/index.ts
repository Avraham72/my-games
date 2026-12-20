import type { GameInfo } from "../types";
import Jumper from "./Jumper";

const info: GameInfo = {
  id: "runner",
  name: "קפיצה",
  description: "רצים וקופצים מעל מכשולים - כמה רחוק תגיעו?",
  icon: "🦘",
  color: "#ffb547",
  unit: "מטר",
  Component: Jumper,
};

export default info;
