import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import type { Plugin } from "vite";
import { readFileSync, writeFileSync } from "node:fs";
import { renderPages, rss, sitemap } from "./build/prerender";
import { buildKnowledge } from "./src/lib/knowledge";

/** Emits /work/<slug>/ and /notes/<slug>/ pages plus sitemap.xml, built from the final index.html. */
function seoPages(): Plugin {
  return {
    name: "seo-pages",
    apply: "build",
    enforce: "post",
    generateBundle(_, bundle) {
      const index = bundle["index.html"];
      if (!index || index.type !== "asset") return;
      const template = String(index.source);
      for (const p of renderPages(template)) this.emitFile({ type: "asset", fileName: p.fileName, source: p.html });
      this.emitFile({ type: "asset", fileName: "sitemap.xml", source: sitemap() });
      this.emitFile({ type: "asset", fileName: "rss.xml", source: rss() });
      // Facts for /api/ask, written next to the function so the server answers from the same data.
      const file = "api/_lib/knowledge.json";
      const next = JSON.stringify(buildKnowledge(), null, 1) + "\n";
      let prev = "";
      try { prev = readFileSync(file, "utf8"); } catch { /* first build */ }
      if (prev !== next) writeFileSync(file, next);
    },
  };
}

// Years of experience for the static (crawlable) HTML, counted the same way as src/data.ts.
const kigaliYear = Number(new Intl.DateTimeFormat("en", { timeZone: "Africa/Kigali", year: "numeric" }).format(new Date()));
const experienceYears = String(kigaliYear - 2022);

export default defineConfig({
  plugins: [
    react(),
    { name: "experience-years", transformIndexHtml: (html) => html.split("%EXPERIENCE_YEARS%").join(experienceYears).split("%BUILD_DATE%").join(new Date().toISOString().slice(0, 10)) },
    {
      // Ownership tags for Google Search Console / Bing Webmaster Tools, set as env vars in Vercel.
      name: "search-verification",
      transformIndexHtml: (html) => {
        const tag = (name: string, value?: string) => (value && /^[\w-]+$/.test(value) ? `<meta name="${name}" content="${value}" />` : "");
        const tags = [tag("google-site-verification", process.env.GOOGLE_SITE_VERIFICATION), tag("msvalidate.01", process.env.BING_SITE_VERIFICATION)].filter(Boolean);
        return html.replace("<!--search-verification-->", tags.join("\n    "));
      },
    },
    seoPages(),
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
