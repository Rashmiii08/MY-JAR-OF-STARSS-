import React from "react";
import ReactDOM from "react-dom/client";
import { HashRouter } from "react-router-dom";
import "./index.css";
import App from "./App.jsx";

// Preserve links from the original BrowserRouter deployment.
if (!location.hash && ["/jar", "/create", "/timeline"].includes(location.pathname)) {
  history.replaceState(null, "", "/#" + location.pathname + location.search);
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </React.StrictMode>,
);
