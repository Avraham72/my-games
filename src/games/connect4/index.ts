import type { GameInfo } from "../types";
import Connect4 from "./Connect4";

const info: GameInfo = {
  id: "connect4",
  name: "ארבע בשורה",
  description: "מפילים אסימונים - ארבעה בשורה מנצחים",
  icon: "🔴",
  color: "#ff8e5e",
  Component: Connect4,
};

export default info;
