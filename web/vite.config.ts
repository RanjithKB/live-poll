import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
  // In dev, Vite forwards /api calls to the Bun server, so there are no CORS issues.
  server: {
    proxy: { "/api": "http://localhost:3000" },
    allowedHosts: [".app.github.dev"], // Codespaces forwarded URLs
  },
});
