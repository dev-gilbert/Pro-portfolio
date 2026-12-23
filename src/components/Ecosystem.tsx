import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Building2, Cloud, Code2, HeartPulse, Receipt, ShoppingCart, Store, Wallet, type LucideIcon } from "lucide-react";
import { caseStudies, ECO_KINDS, ecosystem, type EcoKind } from "../career";
import type { Project } from "../data";
import LiveStatus from "./LiveStatus";

export const ICONS: Record<string, LucideIcon> = {
  store: Store, wallet: Wallet, receipt: Receipt, code: Code2, cart: ShoppingCart, cloud: Cloud, building: Building2, heart: HeartPulse,
};
export const iconFor = (slug: string) => ICONS[ecosystem.find((e) => e.slug === slug)?.icon ?? "code"] ?? Code2;

/** Header art for case studies without screenshots: icon, name and the key facts as a spec card. */
export function SystemVisual({ project }: { project: Project }) {
  const Icon = iconFor(project.slug);
  return (
    <div className={"visual-system k-" + (project.kind ?? "independent")}>
      <div className="vs-grid" aria-hidden="true" />
      <div className="vs-card">
        <div className="vs-head"><Icon size={28} strokeWidth={1.5} /><span>{project.type}</span></div>
        <strong>{project.name}</strong>
        <ul>{project.highlights.slice(0, 3).map((h) => <li key={h}>{h}</li>)}</ul>
        <div className="vs-foot"><span>{project.status ?? project.year}</span><span>{project.employer ?? "Own product"}</span></div>
      </div>
    </div>
  );
}

/** Every product I've worked on, grouped by how: professional work, co-founded companies, independent products. */
export default function Ecosystem({ onOpen }: { onOpen: (slug: string) => void }) {
  const reduced = useReducedMotion();
  const [focus, setFocus] = useState<EcoKind | null>(null);
  const bySlug = new Map(caseStudies.map((p) => [p.slug, p]));

  return (
    <div className="eco">
      <div className="eco-legend" role="group" aria-label="Show">
        {ECO_KINDS.map((k) => {
          const n = ecosystem.filter((e) => bySlug.get(e.slug)?.kind === k.kind).length;
          return (
            <button key={k.kind} className={"eco-key k-" + k.kind + (focus === k.kind ? " is-active" : "")} aria-pressed={focus === k.kind}
              onClick={() => setFocus((f) => (f === k.kind ? null : k.kind))}>
              <i aria-hidden="true" /> {k.label} <small>{n}</small><em>{k.hint}</em>
            </button>
          );
        })}
      </div>
      <ul className="eco-grid">
        {ecosystem.map((e, i) => {
          const p = bySlug.get(e.slug);
          if (!p) return null;
          const Icon = ICONS[e.icon] ?? Code2;
          const dim = focus !== null && p.kind !== focus;
          return (
            <motion.li key={e.slug} initial={reduced ? false : { opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.55, delay: (i % 4) * 0.06, ease: [0.22, 1, 0.36, 1] }} className={dim ? "is-dim" : ""}>
              <button className={"eco-tile k-" + p.kind} data-slug={p.slug} data-cursor="OPEN" onClick={() => onOpen(p.slug)}
                aria-label={`${p.name}, ${e.label}. ${ECO_KINDS.find((k) => k.kind === p.kind)?.label}. Open case study`}>
                <span className="eco-kind">{ECO_KINDS.find((k) => k.kind === p.kind)?.label}</span>
                <Icon size={26} strokeWidth={1.5} aria-hidden="true" />
                <strong>{p.name}</strong>
                <span className="eco-label">{e.label}</span>
                <span className="eco-meta">{p.employer ? p.employer.split(" / ")[0] : p.status ?? p.year} <LiveStatus slug={p.slug} compact /></span>
                <ArrowUpRight className="eco-arrow" size={16} aria-hidden="true" />
              </button>
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}
