import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Personal app — base "./" keeps it portable (works from any static host or file path).
export default defineConfig({
  plugins: [react()],
  base: "./",
});
