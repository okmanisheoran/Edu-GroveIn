import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const pageEntries = Object.fromEntries(
  readdirSync(resolve(process.cwd(), "pages"))
    .filter((file) => file.endsWith(".html"))
    .map((file) => [file.replace(/\.html$/, ""), resolve(process.cwd(), "pages", file)]),
);

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": resolve(process.cwd()),
    },
  },
  build: {
    rollupOptions: {
      input: {
        home: resolve(process.cwd(), "index.html"),
        ...pageEntries,
      },
    },
  },
});
