import type { GameInfo } from "../types";
import Snake from "./Snake";

const info: GameInfo = {
  id: "snake",
  name: "נחש",
  description: "אוכלים פירות, גדלים, ולא נתקעים בקיר",
  icon: "🐍",
  color: "#4fd1a5",
  Component: Snake,
};

export default info;
