import { defineConfig } from "vitest/config";
import { loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";
import { configurePerfectCorpProxy } from "./src/server/perfectCorpProxy";

export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), ""));

  return {
    base: "./",
    plugins: [
      react(),
      {
        name: "perfect-corp-proxy",
        configureServer: configurePerfectCorpProxy,
      },
    ],
    build: {
      rollupOptions: {
        input: {
          main: fileURLToPath(new URL("./index.html", import.meta.url)),
          lens3d: fileURLToPath(new URL("./lens-3d.html", import.meta.url)),
          catEye: fileURLToPath(new URL("./cat-eye.html", import.meta.url)),
        },
      },
    },
    test: {
      environment: "jsdom",
      exclude: ["tests/e2e/**", "**/node_modules/**", "**/dist/**"],
      setupFiles: "./src/test/setup.ts",
    },
  };
});
