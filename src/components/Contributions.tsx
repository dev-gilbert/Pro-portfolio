import { useEffect, useMemo, useRef, useState } from "react";
import { site } from "../data";

type Day = { d: string; c: number; l: number };
type Data = { total: number; days: Day[] };

const CACHE_KEY = "gh-contrib-v1";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const CELL = 11, GAP = 3, STEP = CELL + GAP, TOP = 16, LEFT = 26;

async function load(): Promise<Data> {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* storage unavailable */ }
  const r = await fetch("/api/contributions");
  if (!r.ok) throw new Error("contributions " + r.status);
  const d = (await r.json()) as Data;
  if (!d.days?.length) throw new Error("empty");
  try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(d)); } catch { /* ignore */ }
  return d;
}

const fmt = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** The last year of GitHub contributions as a grid in the site's colours (one column per week). */
export default function Contributions() {
  const [data, setData] = useState<Data | null>(null);
  const [hover, setHover] = useState<{ day: Day; x: number; y: number } | null>(null);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let alive = true;
    load().then((d) => alive && setData(d)).catch(() => { /* hide the grid if GitHub can't be read */ });
    return () => { alive = false; };
  }, []);

  const layout = useMemo(() => {
    if (!data) return null;
    const first = new Date(data.days[0].d + "T12:00:00Z").getUTCDay(); // Sunday = 0 → first row
    const cells = data.days.map((day, i) => ({ day, col: Math.floor((i + first) / 7), row: (i + first) % 7 }));
    const cols = cells[cells.length - 1].col + 1;
    const months: { x: number; label: string }[] = [];
    let last = -1;
    for (const c of cells) {
      const m = Number(c.day.d.slice(5, 7)) - 1;
      if (m !== last && c.row === 0) { last = m; months.push({ x: LEFT + c.col * STEP, label: MONTHS[m] }); }
    }
    const streak = (() => { let s = 0; for (let i = data.days.length - 1; i >= 0; i--) { if (data.days[i].c > 0) s++; else if (i < data.days.length - 1) break; } return s; })();
    const best = data.days.reduce((a, b) => (b.c > a.c ? b : a), data.days[0]);
    return { cells, cols, months: months.filter((m, i) => i === 0 || m.x - months[i - 1].x > 24), streak, best };
  }, [data]);

  if (!data || !layout) return null;
  const w = LEFT + layout.cols * STEP, h = TOP + 7 * STEP;

  return (
    <figure className="contrib" ref={wrap}>
      <figcaption className="contrib-head">
        <span><b>{data.total.toLocaleString("en")}</b> CONTRIBUTIONS IN THE LAST YEAR</span>
        {layout.streak > 1 && <span><b>{layout.streak}</b> DAY STREAK</span>}
        <span>BUSIEST DAY <b>{layout.best.c}</b> · {fmt(layout.best.d).toUpperCase()}</span>
      </figcaption>
      <div className="contrib-scroll" data-lenis-prevent>
        <svg viewBox={`0 0 ${w} ${h}`} style={{ minWidth: w }} role="img"
          aria-label={`${data.total} GitHub contributions in the last year`} onMouseLeave={() => setHover(null)}>
          {layout.months.map((m) => <text key={m.x} x={m.x} y={10} className="contrib-label">{m.label}</text>)}
          {["Mon", "Wed", "Fri"].map((d, i) => <text key={d} x={0} y={TOP + (1 + i * 2) * STEP + 9} className="contrib-label">{d}</text>)}
          {layout.cells.map(({ day, col, row }) => (
            <rect key={day.d} x={LEFT + col * STEP} y={TOP + row * STEP} width={CELL} height={CELL} rx={2}
              className={`contrib-cell l${day.l}`}
              onMouseEnter={(e) => {
                const box = wrap.current!.getBoundingClientRect(), r = e.currentTarget.getBoundingClientRect();
                setHover({ day, x: r.left - box.left + r.width / 2, y: r.top - box.top });
              }} />
          ))}
        </svg>
      </div>
      {hover && (
        <span className="contrib-tip" style={{ left: hover.x, top: hover.y }} role="status">
          <b>{hover.day.c === 0 ? "No" : hover.day.c} contribution{hover.day.c === 1 ? "" : "s"}</b> on {fmt(hover.day.d)}
        </span>
      )}
      <div className="contrib-foot">
        <a href={site.github} target="_blank" rel="noreferrer">@{site.githubUser}</a>
        <span className="contrib-legend" aria-hidden="true">LESS {[0, 1, 2, 3, 4].map((l) => <i key={l} className={`l${l}`} />)} MORE</span>
      </div>
    </figure>
  );
}
