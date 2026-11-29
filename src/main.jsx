import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import App from "./App";
import AuthProvider from "./auth/AuthProvider";
import "./styles.css";

// Hash routing supports refreshes inside GitHub Pages folder /10/.
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <HashRouter>
      <AuthProvider><App /></AuthProvider>
    </HashRouter>
  </StrictMode>,
);
