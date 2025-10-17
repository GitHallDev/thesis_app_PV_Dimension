import { defineConfig } from "vitest/config";
import viteConfig from './vite.config';

export default defineConfig({
   ...viteConfig,
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"], // Tu peux utiliser setup.ts pour configuration globale
  },
});
