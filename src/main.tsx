import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { registerSW } from "virtual:pwa-register";
import App from "./App";
import { unlockAudio } from "./lib/sound";
import "./styles.css";

registerSW({ immediate: true });
window.addEventListener("pointerdown", unlockAudio, { once: true });

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
