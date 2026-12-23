import { useState } from "react";
import type { Arch } from "../career";

const CW = 230, RH = 104, NW = 186, NH = 62, PAD = 14;

/** Interactive architecture diagram: hover or focus a box to light up what it talks to. */
export default function ArchDiagram({ arch, name }: { arch: Arch; name: string }) {
  const [hot, setHot] = useState<string | null>(null);
  const pos = Object.fromEntries(arch.nodes.map((n) => [n.id, { x: PAD + n.col * CW, y: PAD + n.row * RH }]));
  const cols = Math.max(...arch.nodes.map((n) => n.col)) + 1;
  const rows = Math.max(...arch.nodes.map((n) => n.row)) + 1;
  const W = PAD * 2 + (cols - 1) * CW + NW, H = PAD * 2 + (rows - 1) * RH + NH;
  const linked = (id: string) => !hot || hot === id || arch.edges.some(([a, b]) => (a === hot && b === id) || (b === hot && a === id));

  return (
    <figure className="arch">
      <div className="arch-scroll">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Architecture of ${name}: ${arch.nodes.map((n) => n.label).join(", ")}`} style={{ minWidth: Math.min(W, 640) }}>
          <defs>
            <marker id="arch-head" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 8 4 0 8z" fill="currentColor" /></marker>
          </defs>
          {arch.edges.map(([a, b, label]) => {
            const A = pos[a], B = pos[b];
            if (!A || !B) return null;
            const forward = B.x > A.x, sameCol = B.x === A.x;
            const x1 = sameCol ? A.x + NW / 2 : forward ? A.x + NW : A.x, y1 = sameCol ? (B.y > A.y ? A.y + NH : A.y) : A.y + NH / 2;
            const x2 = sameCol ? B.x + NW / 2 : forward ? B.x : B.x + NW, y2 = sameCol ? (B.y > A.y ? B.y : B.y + NH) : B.y + NH / 2;
            const dx = sameCol ? 0 : (x2 - x1) / 2;
            const d = sameCol ? `M${x1} ${y1}L${x2} ${y2}` : `M${x1} ${y1}C${x1 + dx} ${y1} ${x2 - dx} ${y2} ${x2} ${y2}`;
            const on = !hot || hot === a || hot === b;
            return (
              <g key={a + b} className={"arch-edge" + (on ? "" : " is-dim") + (hot && on ? " is-hot" : "")}>
                <path d={d} markerEnd="url(#arch-head)" />
                {label && <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 6} textAnchor="middle">{label}</text>}
              </g>
            );
          })}
          {arch.nodes.map((n) => {
            const p = pos[n.id];
            return (
              <g key={n.id} className={`arch-node t-${n.tone ?? "core"}` + (linked(n.id) ? "" : " is-dim") + (hot === n.id ? " is-hot" : "")}
                transform={`translate(${p.x} ${p.y})`} tabIndex={0} role="button" aria-label={`${n.label}${n.sub ? `: ${n.sub}` : ""}`}
                onMouseEnter={() => setHot(n.id)} onMouseLeave={() => setHot(null)} onFocus={() => setHot(n.id)} onBlur={() => setHot(null)}>
                <rect width={NW} height={NH} rx="10" />
                <text x="14" y="26" className="arch-label">{n.label}</text>
                {n.sub && <text x="14" y="45" className="arch-sub">{n.sub.length > 34 ? n.sub.slice(0, 33) + "…" : n.sub}</text>}
                {n.sub && n.sub.length > 34 && <title>{n.sub}</title>}
              </g>
            );
          })}
        </svg>
      </div>
      <figcaption>{arch.caption} <span>Hover or tab through a box to trace its connections.</span></figcaption>
    </figure>
  );
}
