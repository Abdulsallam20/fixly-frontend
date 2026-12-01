import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    {/* BrowserRouter must wrap everything that uses routing hooks */}
    <BrowserRouter>
      {/* AuthProvider makes the logged-in user available everywhere */}
      <AuthProvider>
        <App />
        {/* One ToastContainer for the whole app */}
        <ToastContainer position="top-right" autoClose={4000} newestOnTop />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
