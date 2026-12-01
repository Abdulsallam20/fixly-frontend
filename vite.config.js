import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // The Fixly backend does not enable CORS, so the browser would block
    // requests sent directly from http://localhost:5173 to http://localhost:5000.
    // The proxy below forwards every request that starts with /api to the
    // backend. The browser only ever talks to the Vite server (same origin),
    // so there is no cross-origin request and no CORS error.
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
    },
  },
});
