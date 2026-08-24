import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [
    react(),

    // Enables Tailwind CSS inside the Vite project
    tailwindcss(),
  ],server: {open: true}
});