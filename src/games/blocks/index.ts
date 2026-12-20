import type { GameInfo } from "../types";
import FallingBlocks from "./FallingBlocks";

const info: GameInfo = {
  id: "blocks",
  name: "בלוקים נופלים",
  description: "מסדרים צורות שנופלות וממלאים שורות",
  icon: "🧱",
  color: "#9b6bff",
  Component: FallingBlocks,
};

export default info;
