import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CornerDownLeft, Search } from "lucide-react";

export type Cmd = { id: string; label: string; hint: string; run: () => void };

export default function CommandPalette({ commands, open, setOpen }: { commands: Cmd[]; open: boolean; setOpen: (v: boolean) => void }) {
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? commands.filter((c) => (c.label + " " + c.hint).toLowerCase().includes(s)) : commands;
  }, [commands, q]);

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
              <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type a command or search…"
                role="combobox" aria-expanded="true" aria-controls="cmdk-list" aria-autocomplete="list"
                aria-activedescendant={list[idx] ? "cmd-" + list[idx].id : undefined} aria-label="Search commands"
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => Math.min(i + 1, list.length - 1)); }
                  if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => Math.max(i - 1, 0)); }
                  if (e.key === "Enter") run(list[idx]);
                }} />
              <kbd>ESC</kbd>
            </div>
            <ul id="cmdk-list" role="listbox" ref={listRef}>
              {list.length === 0 && <li className="cmdk-empty" role="option" aria-selected="false" aria-disabled="true">No results</li>}
              {list.map((c, i) => (
                <li id={"cmd-" + c.id} role="option" aria-selected={i === idx} key={c.id} className={i === idx ? "active" : ""} onMouseEnter={() => setIdx(i)} onClick={() => run(c)}>
                  <span>{c.label}</span><em>{c.hint}</em>{i === idx && <CornerDownLeft size={14} aria-hidden="true" />}
                </li>
              ))}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
