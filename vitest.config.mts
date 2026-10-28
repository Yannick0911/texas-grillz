import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    globals: true,
    passWithNoTests: true,
    // Évite l'explosion de mémoire jsdom (12 cœurs = 24 workers concurrents menant au crash OOM)
    fileParallelism: false,
    // Extends Vitest's own default exclude list (node_modules, dist,
    // cypress, .git/.cache/.output/.temp, tool config files) with
    // .worktrees/: those are separate checkouts with their own
    // node_modules; without this they get picked up as extra test files
    // when running from the main repo root, producing duplicate-React
    // hook errors unrelated to any real test failure.
    exclude: [
      "**/node_modules/**",
      "**/dist/**",
      "**/cypress/**",
      "**/.{idea,git,cache,output,temp}/**",
      "**/{karma,rollup,webpack,vite,vitest,jest,ava,babel,nyc,cypress,tsup,build}.config.*",
      "**/.worktrees/**",
    ],
  },
  resolve: {
    alias: {
      "@": import.meta.dirname,
    },
  },
});
