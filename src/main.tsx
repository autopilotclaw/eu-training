import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import App from "./App";

// Nur im Dev-Server: Daten für die Playwright-Tests sichtbar machen
if (import.meta.env.DEV) import("./data").then((d) => ((window as unknown as { __EU: unknown }).__EU = d));

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
