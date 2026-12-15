import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    target: "es2020",
    cssMinify: true,
    rollupOptions: {
      output: {
        // Split rarely-changing libraries into their own long-cached chunks.
        manualChunks: {
          react: ["react", "react-dom"],
          motion: ["motion/react"],
          lenis: ["lenis"],
        },
      },
    },
  },
});
