import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { CatEyePage } from "./CatEyePage";
import "./cat-eye.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <CatEyePage />
  </StrictMode>,
);
