import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CornerDownLeft, Search } from "lucide-react";

export type Cmd = { id: string; label: string; hint: string; run: () => void; /** Extra searchable text, e.g. a note's body. */ text?: string };

/** ~90 characters of `text` around the first query word, with that word marked. */
function snippet(text: string, words: string[]) {
  const low = text.toLowerCase();
  const at = Math.min(...words.map((w) => low.indexOf(w)).filter((i) => i >= 0));
  if (!isFinite(at)) return null;
  const start = Math.max(0, text.lastIndexOf(" ", Math.max(0, at - 40)) + 1);
  let end = Math.min(text.length, start + 110);
  if (end < text.length) end = Math.max(at + 20, text.lastIndexOf(" ", end));
  const piece = text.slice(start, end);
  const w = words.find((x) => low.indexOf(x) === at)!;
  const i = at - start;
  return <small className="cmdk-snippet">{start > 0 && "…"}{piece.slice(0, i)}<mark>{piece.slice(i, i + w.length)}</mark>{piece.slice(i + w.length)}{end < text.length && "…"}</small>;
}

export default function CommandPalette({ commands, open, setOpen }: { commands: Cmd[]; open: boolean; setOpen: (v: boolean) => void }) {
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const words = useMemo(() => q.trim().toLowerCase().split(/\s+/).filter(Boolean), [q]);
  const list = useMemo(() => {
    if (!words.length) return commands.map((c) => ({ c, inBody: false }));
    const hits = commands.flatMap((c) => {
      const head = (c.label + " " + c.hint).toLowerCase();
      const all = head + " " + (c.text ?? "").toLowerCase();
      if (!words.every((w) => all.includes(w))) return [];
      return [{ c, inBody: !words.every((w) => head.includes(w)) }];
    });
    return hits.sort((a, b) => Number(a.inBody) - Number(b.inBody)); // title matches first
  }, [commands, words]);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open, setOpen]);
  useEffect(() => { if (open) { setQ(""); setIdx(0); setTimeout(() => input.current?.focus(), 30); } }, [open]);
  useEffect(() => setIdx(0), [q]);
  useEffect(() => { listRef.current?.querySelector(".active")?.scrollIntoView({ block: "nearest" }); }, [idx]);

  const run = (c?: Cmd) => { if (!c) return; setOpen(false); setTimeout(c.run, 250); };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="cmdk-backdrop" data-lenis-prevent initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
          <motion.div className="cmdk" role="dialog" aria-modal="true" aria-label="Command palette" onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: -16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10, scale: 0.97 }} transition={{ type: "spring", stiffness: 380, damping: 30 }}>
            <div className="cmdk-input"><Search size={16} aria-hidden="true" />
              <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search notes, projects or commands…"
                role="combobox" aria-expanded="true" aria-controls="cmdk-list" aria-autocomplete="list"
                aria-activedescendant={list[idx] ? "cmd-" + list[idx].c.id : undefined} aria-label="Search commands"
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => Math.min(i + 1, list.length - 1)); }
                  if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => Math.max(i - 1, 0)); }
                  if (e.key === "Enter") run(list[idx]?.c);
                }} />
              <kbd>ESC</kbd>
            </div>
            <ul id="cmdk-list" role="listbox" ref={listRef}>
              {list.length === 0 && <li className="cmdk-empty" role="option" aria-selected="false" aria-disabled="true">No results</li>}
              {list.map(({ c, inBody }, i) => (
                <li id={"cmd-" + c.id} role="option" aria-selected={i === idx} key={c.id} className={(i === idx ? "active" : "") + (inBody ? " has-snippet" : "")} onMouseEnter={() => setIdx(i)} onClick={() => run(c)}>
                  <span>{c.label}{inBody && c.text && snippet(c.text, words)}</span><em>{c.hint}</em>{i === idx && <CornerDownLeft size={14} aria-hidden="true" />}
                </li>
              ))}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
