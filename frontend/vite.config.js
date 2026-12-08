import {lastlinkIcons} from "./scripts/pwaIcons.mjs";

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ command }) => ({
  // Local development: /
  // Production build: /lastlinkportal/
  base: command === "build"
    ? "/lastlinkportal/"
    : "/",

  plugins: [
    react(),
    lastlinkIcons(),
    tailwindcss(),
  ],

  server: {
    host: "localhost",
    port: 5173,
    strictPort: true,

    proxy: {
      "/api": {
        target: "http://localhost:3001",
        changeOrigin: true,
      },

      "/socket.io": {
        target: "http://localhost:3001",
        changeOrigin: true,
        ws: true,
      },
    },
  },

  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
}));
