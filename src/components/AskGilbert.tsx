import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { MessageCircle, Send, X } from "lucide-react";
import { buildKnowledge, localAnswer } from "../lib/knowledge";
import { track } from "../lib/track";

type Msg = { role: "user" | "assistant"; content: string; sources?: { title: string; href?: string }[]; local?: boolean };

const STARTERS = ["Has he worked with payments?", "Is he open to relocating?", "What's his strongest backend experience?", "How do I contact him?"];

/** "Ask about Gilbert": answers from the portfolio's facts only, with sources. */
export default function AskGilbert({ open, setOpen, onNavigate }: { open: boolean; setOpen: (v: boolean) => void; onNavigate: (href: string) => void }) {
  const knowledge = useMemo(() => buildKnowledge(), []);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => { if (open) setTimeout(() => input.current?.focus(), 120); }, [open]);
  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" }); }, [msgs, busy]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, setOpen]);

  const ask = async (question: string) => {
    const text = question.trim();
    if (!text || busy) return;
    track("ask");
    const history = msgs.map(({ role, content }) => ({ role, content }));
    setMsgs((m) => [...m, { role: "user", content: text }]);
    setQ("");
    setBusy(true);
    let reply: Msg;
    try {
      const r = await fetch("/api/ask", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ q: text, history }) });
      const d = await r.json().catch(() => ({}));
      if (r.status === 429) reply = { role: "assistant", content: d.error ?? "Too many questions for now. Try again later." };
      else if (d.mode === "ai" && d.answer) reply = { role: "assistant", content: d.answer, sources: d.sources };
      else throw new Error("local");
    } catch {
      const l = localAnswer(text, knowledge);
      reply = { role: "assistant", content: l.answer, sources: l.sources, local: true };
    }
    setMsgs((m) => [...m, reply]);
    setBusy(false);
  };

  return (
    <>
      <button className={"ask-launch" + (open ? " is-open" : "")} onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="ask-panel">
        <MessageCircle size={16} aria-hidden="true" /><span>Ask about me</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.section id="ask-panel" className="ask-panel glass" role="dialog" aria-label="Ask about Gilbert"
            initial={{ opacity: 0, y: 16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.98 }} transition={{ duration: 0.22 }}>
            <header>
              <div><strong>Ask about Gilbert</strong><small>Answers come only from this portfolio, with sources.</small></div>
              <button onClick={() => setOpen(false)} aria-label="Close"><X size={16} /></button>
            </header>
            <div className="ask-list" ref={list} aria-live="polite">
              {!msgs.length && (
                <div className="ask-starters">
                  {STARTERS.map((s) => <button key={s} onClick={() => void ask(s)}>{s}</button>)}
                </div>
              )}
              {msgs.map((m, i) => (
                <div key={i} className={"ask-msg is-" + m.role}>
                  <p>{m.content}</p>
                  {!!m.sources?.length && (
                    <span className="ask-sources">{m.local ? "From: " : "Sources: "}
                      {m.sources.map((s) => <button key={s.title} onClick={() => { if (s.href) { onNavigate(s.href); setOpen(false); } }}>{s.title}</button>)}
                    </span>
                  )}
                </div>
              ))}
              {busy && <div className="ask-msg is-assistant is-typing"><p><i /><i /><i /></p></div>}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); void ask(q); }}>
              <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} maxLength={500} placeholder="e.g. What did he build at Algorithm Inc.?" aria-label="Your question" />
              <button type="submit" disabled={!q.trim() || busy} aria-label="Send"><Send size={15} /></button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
