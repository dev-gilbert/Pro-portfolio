import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Years of experience for the static (crawlable) HTML, counted the same way as src/data.ts.
const kigaliYear = Number(new Intl.DateTimeFormat("en", { timeZone: "Africa/Kigali", year: "numeric" }).format(new Date()));
const experienceYears = String(kigaliYear - 2022);

export default defineConfig({
  plugins: [
    react(),
    { name: "experience-years", transformIndexHtml: (html) => html.split("%EXPERIENCE_YEARS%").join(experienceYears) },
  ],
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
