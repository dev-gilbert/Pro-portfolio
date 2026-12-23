"""Generates the link-preview images (1200x630) for each case study and note:
public/og/work-<slug>.png and public/og/note-<slug>.png.

Reads titles from src/data.ts and src/notes.ts. Run after adding or renaming a note/project:
    python3 scripts/og_images.py      (needs Pillow and the Inter font; any bold sans works)
"""
import pathlib, re, textwrap
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "og"
W, H = 1200, 630
BG, FG, ACID, MUTED, LINE = (8, 9, 9), (242, 241, 235), (215, 243, 106), (140, 143, 135), (44, 47, 43)


def font(*names, size):
    for n in names:
        for p in [f"/usr/share/fonts/opentype/inter/{n}", f"/usr/share/fonts/truetype/dejavu/{n}", n]:
            if pathlib.Path(p).exists():
                return ImageFont.truetype(p, size)
    return ImageFont.load_default(size)


BOLD = lambda s: font("Inter-ExtraBold.otf", "DejaVuSans-Bold.ttf", size=s)
REG = lambda s: font("Inter-Regular.otf", "DejaVuSans.ttf", size=s)
MONO = lambda s: font("DejaVuSansMono.ttf", size=s)


def canvas():
    img = Image.new("RGB", (W, H), BG)
    glow = Image.new("RGB", (W, H), BG)
    g = ImageDraw.Draw(glow)
    g.ellipse((720, -260, 1440, 380), fill=(50, 64, 30))
    g.ellipse((-300, 360, 360, 980), fill=(26, 42, 48))
    img = Image.blend(img, glow.filter(ImageFilter.GaussianBlur(150)), 0.9)
    d = ImageDraw.Draw(img)
    # contour "hills" along the bottom, echoing the site's hero
    import math
    for i in range(14):
        depth = i / 13
        pts = []
        for x in range(0, W + 20, 20):
            y = H * (0.62 + depth * 0.34) - (math.sin(x * 0.006 + i * 0.5) * 18 + math.sin(x * 0.013 - i * 0.3) * 9) * (0.5 + depth)
            pts.append((x, y))
        c = tuple(int(BG[k] + (ACID[k] - BG[k]) * (0.05 + depth * 0.14)) for k in range(3))
        d.line(pts, fill=c, width=1)
    return img, d


def tracked(d, xy, text, f, fill, track):
    x, y = xy
    for ch in text:
        d.text((x, y), ch, font=f, fill=fill)
        x += d.textlength(ch, font=f) + track
    return x


def wrap(d, text, f, max_w):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if d.textlength(t, font=f) <= max_w:
            cur = t
        else:
            lines.append(cur); cur = w
    lines.append(cur)
    return lines


def header(d, left, right):
    d.text((64, 56), left, font=MONO(17), fill=MUTED)
    d.text((W - 64, 56), right, font=MONO(17), fill=MUTED, anchor="ra")
    d.line((64, 92, W - 64, 92), fill=LINE, width=1)


def footer(d, left):
    d.line((64, H - 74, W - 64, H - 74), fill=LINE, width=1)
    d.text((64, H - 56), left, font=MONO(17), fill=(196, 199, 188))
    d.text((W - 64, H - 56), "gilbertmuhire.zebracode.app", font=MONO(17), fill=ACID, anchor="ra")


def note_image(n):
    img, d = canvas()
    header(d, "GILBERT MUHIRE  /  NOTES", f"{n['date'].upper()}  ·  {n['read'].upper()} READ")
    size = 64
    while True:
        f = BOLD(size)
        lines = wrap(d, n["title"], f, W - 128)
        if len(lines) <= 3 or size <= 44:
            break
        size -= 4
    y = 132
    for line in lines[:3]:
        tracked(d, (62, y), line, f, FG, -size * 0.045)
        y += int(size * 1.08)
    dek = textwrap.shorten(n["dek"], 170, placeholder="…")
    for line in wrap(d, dek, REG(24), W - 220)[:3]:
        d.text((64, y + 18), line, font=REG(24), fill=(170, 173, 164))
        y += 34
    footer(d, "  ·  ".join(t.upper() for t in n["tags"]))
    return img


def work_image(p):
    img, d = canvas()
    header(d, f"GILBERT MUHIRE  /  CASE STUDY {p['number']}", p["status"].upper() if p.get("status") else p["year"])
    shot = ROOT / "public" / "work" / p["slug"] / "hero.jpg"
    text_w = W - 128
    if shot.exists():
        text_w = 520
        s = Image.open(shot).convert("RGB")
        fw = 560
        s = s.resize((fw, int(fw * s.height / s.width)))
        frame = Image.new("RGB", (fw, s.height + 26), (27, 30, 28))
        frame.paste(s, (0, 26))
        fd = ImageDraw.Draw(frame)
        for i, c in enumerate([(227, 141, 123), (213, 191, 112), (140, 189, 124)]):
            fd.ellipse((12 + i * 14, 9, 20 + i * 14, 17), fill=c)
        frame = frame.rotate(-2.5, expand=True, fillcolor=BG, resample=Image.BICUBIC)
        shadow = Image.new("RGBA", (frame.width + 60, frame.height + 60), (0, 0, 0, 0))
        ImageDraw.Draw(shadow).rectangle((30, 40, frame.width + 30, frame.height + 40), fill=(0, 0, 0, 150))
        shadow = shadow.filter(ImageFilter.GaussianBlur(24))
        img.paste(shadow, (W - frame.width - 70, 128), shadow)
        img.paste(frame, (W - frame.width - 40, 118))
        d = ImageDraw.Draw(img)
    size = 104
    while d.textlength(p["name"], font=BOLD(size)) > text_w and size > 56:
        size -= 6
    tracked(d, (60, 150), p["name"], BOLD(size), FG, -size * 0.05)
    d.text((64, 150 + size + 18), p["type"].upper(), font=MONO(20), fill=ACID)
    y = 150 + size + 64
    desc = textwrap.shorten(p["description"], 150 if shot.exists() else 200, placeholder="…")
    for line in wrap(d, desc, REG(24), text_w)[:4]:
        d.text((64, y), line, font=REG(24), fill=(176, 179, 170))
        y += 34
    footer(d, "  ·  ".join(t.upper() for t in p["tags"][:5]))
    return img


def parse_notes():
    src = (ROOT / "src" / "notes.ts").read_text(encoding="utf-8")
    pat = re.compile(r'slug: "(?P<slug>[^"]+)",\s*title: "(?P<title>[^"]+)",\s*dek: "(?P<dek>[^"]+)",\s*date: "(?P<date>[^"]+)",\s*read: "(?P<read>[^"]+)",\s*tags: \[(?P<tags>[^\]]*)\]')
    return [{**m.groupdict(), "tags": re.findall(r'"([^"]+)"', m["tags"])} for m in pat.finditer(src)]


def parse_projects():
    src = (ROOT / "src" / "data.ts").read_text(encoding="utf-8")
    career = (ROOT / "src" / "career.ts").read_text(encoding="utf-8")
    # Featured projects (data.ts) plus the extra case studies (career.ts).
    block = src[src.index("export const projects"): src.index("export const services")] + \
        career[career.index("export const moreProjects"): career.index("export const caseStudies")]
    out = []
    for chunk in block.split("slug: ")[1:]:
        get = lambda k: (re.search(rf'\b{k}: "([^"]+)"', chunk) or [None, None])[1]
        out.append({
            "slug": re.match(r'"([^"]+)"', chunk)[1], "number": get("number"), "name": get("name"), "type": get("type"),
            "year": get("year"), "status": get("status"), "description": get("description"),
            "tags": re.findall(r'"([^"]+)"', re.search(r"tags: \[([^\]]*)\]", chunk)[1]),
        })
    return out


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for n in parse_notes():
        note_image(n).save(OUT / f"note-{n['slug']}.png", optimize=False)
        print("note", n["slug"])
    for p in parse_projects():
        work_image(p).save(OUT / f"work-{p['slug']}.png", optimize=False)
        print("work", p["slug"])
