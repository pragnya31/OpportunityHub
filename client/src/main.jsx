
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App.jsx";
import "./index.css";

import { SavedProvider } from "./context/SavedContext";
import { ApplicationProvider } from "./context/ApplicationContext";
import { AuthProvider } from "./context/AuthContext";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <SavedProvider>
          <ApplicationProvider>
            <App />
          </ApplicationProvider>
        </SavedProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
