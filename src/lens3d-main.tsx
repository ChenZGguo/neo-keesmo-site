import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Lens3DPage } from "./Lens3DPage";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Lens3DPage />
  </StrictMode>,
);
