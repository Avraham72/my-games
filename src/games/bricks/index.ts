import type { GameInfo } from "../types";
import Bricks from "./Bricks";

const info: GameInfo = {
  id: "bricks",
  name: "שוברים לבנים",
  description: "מחבט וכדור ששוברים את כל הלבנים",
  icon: "🏓",
  color: "#f2a65a",
  Component: Bricks,
};

export default info;
