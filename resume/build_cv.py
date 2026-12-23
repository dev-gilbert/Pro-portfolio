"""Builds public/cv/Gilbert-Muhire-CV-<years>.pdf for each experience count.

The site picks the copy that matches the current year (see cvUrl() in src/data.ts),
so the CV says 4+ years in 2026, 5+ in 2027, and so on without a redeploy.
Edit resume/cv.html, then run:  python3 resume/build_cv.py   (needs: pip install playwright && playwright install chromium)
"""
import asyncio, pathlib
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
TEMPLATE = (ROOT / "resume" / "cv.html").read_text(encoding="utf-8")
OUT = ROOT / "public" / "cv"
YEARS = [4, 5, 6, 7, 8, 9]  # keep in sync with CV_YEARS in src/data.ts and api/cv.js
FOOTER = '<div style="width:100%;text-align:center;font-family:Arial,\'Liberation Sans\';font-size:7.5pt;color:#666;letter-spacing:.04em">MUHIRE GILBERT &nbsp;|&nbsp; CV</div>'

async def main():
    OUT.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as p:
        browser = await p.chromium.launch(executable_path="/usr/bin/google-chrome") if pathlib.Path("/usr/bin/google-chrome").exists() else await p.chromium.launch()
        page = await browser.new_page()
        for y in YEARS:
            await page.set_content(TEMPLATE.replace("{{YEARS}}", str(y)), wait_until="load")
            await page.pdf(path=str(OUT / f"Gilbert-Muhire-CV-{y}.pdf"), format="Letter", display_header_footer=True,
                           header_template="<span></span>", footer_template=FOOTER,
                           margin={"top": "0.45in", "bottom": "0.48in", "left": "0.62in", "right": "0.62in"})
            print("built", y)
        await browser.close()

asyncio.run(main())
