import { useEffect, useState } from "react";

type Result = { slug: string; url: string; up: boolean; code: number; ms: number };
let request: Promise<Result[]> | null = null;
/** One shared request per page load; the server caches results for 5 minutes. */
const load = (): Promise<Result[]> => (request ??= fetch("/api/status")
  .then((r) => (r.ok ? r.json() : { results: [] }))
  .then((d: { results?: Result[] }) => d.results ?? [])
  .catch((): Result[] => []));

export const LIVE_SLUGS = ["zebracode", "swiftmarket"];

/** "● Up · 120 ms" for products that are live. Renders nothing until there's a real answer. */
export default function LiveStatus({ slug, compact = false }: { slug: string; compact?: boolean }) {
  const [r, setR] = useState<Result | null>(null);
  useEffect(() => {
    if (!LIVE_SLUGS.includes(slug)) return;
    let live = true;
    void load().then((all) => { if (live) setR(all.find((x) => x.slug === slug) ?? null); });
    return () => { live = false; };
  }, [slug]);
  if (!r) return null;
  const label = r.up ? `Up · ${r.ms} ms` : "Down right now";
  return (
    <span className={"live-status" + (r.up ? " is-up" : " is-down") + (compact ? " is-compact" : "")}
      title={`${r.url.replace(/^https:\/\//, "")}: ${r.up ? `answered in ${r.ms} ms` : "not answering"}, checked within the last 5 minutes`}>
      <i aria-hidden="true" />{label}
    </span>
  );
}
