import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import allIcons from "./vite-plugin-icons.js";

// https://vite.dev/config/
export default defineConfig({
  base: "./", // relative paths, so it can be hosted under any folder
  plugins: [react(), tailwindcss(), allIcons()],
});
