// Captures real screenshots and a short scroll-through recording of each product,
// for the case studies. Run by .github/workflows/capture.yml (needs Playwright + ffmpeg):
//   node capture.mjs <output dir>   → <out>/<slug>/{hero,s1..s4,mobile}.jpg, tour.mp4
import { chromium, devices } from "playwright";
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUT = process.argv[2] ?? "public/work";
const SITES = [
  {
    slug: "zebracode",
    url: "https://zebracode.app/",
    sections: ["Thirteen services, one team", "Six steps from idea to launch", "Products and design concepts", "Practical courses in web and mobile development"],
  },
  {
    slug: "swiftmarket",
    url: "https://www.swiftmarket.app/",
    sections: ["Your customers are already on WhatsApp", "Payments made for Africa", "Your whole business, at a glance", "From checkout to doorstep"],
  },
];

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function settle(page) {
  await page.waitForLoadState("networkidle", { timeout: 20000 }).catch(() => {});
  await page.evaluate(() => document.fonts?.ready).catch(() => {});
  await wait(1500);
}

/** Dismiss cookie / consent banners (choosing the privacy-preserving option) so they don't cover the shots. */
async function dismissBanners(page) {
  for (const name of ["Decline", "Reject", "Reject all", "Decline all"]) {
    const b = page.getByRole("button", { name, exact: true }).first();
    if (await b.count().catch(() => 0)) { await b.click({ timeout: 2000 }).catch(() => {}); await wait(500); }
  }
}

/** Scroll so an element's top sits just under the site's sticky header. */
async function frameAt(page, el, offset = 130) {
  await el.evaluate((e, o) => window.scrollTo({ top: e.getBoundingClientRect().top + window.scrollY - o, behavior: "instant" }), offset);
}

/** Scroll through the whole page once so lazy images and scroll animations have run. */
async function warmUp(page) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 600) { await page.mouse.wheel(0, 600); await wait(120); }
  await page.evaluate(() => window.scrollTo(0, 0));
  await wait(800);
}

async function shoot(browser, site, dir) {
  const manifest = { shots: [], video: null, mobile: null };
  // Desktop screenshots
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: "no-preference" });
  const page = await ctx.newPage();
  await page.goto(site.url, { waitUntil: "domcontentloaded", timeout: 45000 });
  await settle(page);
  await dismissBanners(page);
  await warmUp(page);
  await page.screenshot({ path: join(dir, "hero.jpg"), type: "jpeg", quality: 82 });
  manifest.shots.push({ file: "hero.jpg", label: "Home" });
  let i = 1;
  for (const text of site.sections) {
    const el = page.getByText(text, { exact: false }).first();
    if (!(await el.count())) continue;
    await frameAt(page, el);
    await wait(1400);
    const file = `s${i++}.jpg`;
    await page.screenshot({ path: join(dir, file), type: "jpeg", quality: 82 });
    manifest.shots.push({ file, label: text });
  }
  await ctx.close();

  // Mobile screenshot
  const mctx = await browser.newContext({ ...devices["iPhone 13"] });
  const m = await mctx.newPage();
  await m.goto(site.url, { waitUntil: "domcontentloaded", timeout: 45000 });
  await settle(m);
  await dismissBanners(m);
  await m.screenshot({ path: join(dir, "mobile.jpg"), type: "jpeg", quality: 82 });
  manifest.mobile = "mobile.jpg";
  await mctx.close();

  // Screen recording: a calm scroll through the page
  const vdir = join(dir, "_video");
  mkdirSync(vdir, { recursive: true });
  const vctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, recordVideo: { dir: vdir, size: { width: 1280, height: 800 } } });
  const v = await vctx.newPage();
  await v.goto(site.url, { waitUntil: "domcontentloaded", timeout: 45000 });
  await settle(v);
  await dismissBanners(v);
  await v.evaluate(() => window.scrollTo(0, 0));
  await v.mouse.move(640, 400);
  await wait(1200);
  const total = await v.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const steps = 70, stepPx = Math.min(140, Math.max(40, total / steps));
  for (let s = 0; s < steps; s++) { await v.mouse.wheel(0, stepPx); await wait(170); }
  await wait(1200);
  await vctx.close();
  const raw = readdirSync(vdir).find((f) => f.endsWith(".webm"));
  if (raw) {
    // Trim the blank first second, H.264 for every browser, no audio, fast start.
    execFileSync("ffmpeg", ["-y", "-ss", "1.2", "-i", join(vdir, raw), "-t", "16", "-vf", "scale=1280:-2,fps=30",
      "-c:v", "libx264", "-preset", "veryfast", "-crf", "27", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", join(dir, "tour.mp4")]);
    manifest.video = "tour.mp4";
  }
  rmSync(vdir, { recursive: true, force: true });

  // Smaller copies for cards and gallery tiles (the full size is kept for the lightbox).
  const small = (file, width) => execFileSync("ffmpeg", ["-y", "-v", "error", "-i", join(dir, file), "-vf", `scale=${width}:-2`, "-q:v", "4", join(dir, file.replace(".jpg", `-${width}.jpg`))]);
  for (const s of manifest.shots) small(s.file, 800);
  small("mobile.jpg", 420);
  return manifest;
}

const browser = await chromium.launch();
const all = {};
for (const site of SITES) {
  const dir = join(OUT, site.slug);
  mkdirSync(dir, { recursive: true });
  try {
    all[site.slug] = await shoot(browser, site, dir);
    console.log("captured", site.slug, all[site.slug]);
  } catch (e) {
    console.error("failed", site.slug, e);
  }
}
await browser.close();
writeFileSync(join(OUT, "manifest.json"), JSON.stringify({ capturedAt: new Date().toISOString(), sites: all }, null, 2) + "\n");
