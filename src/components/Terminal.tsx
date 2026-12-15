import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { projects, site, stack, yearsOfExperience, cvUrl } from "../data";
import { notes } from "../notes";
import { lookAt } from "./Eyes";

/** Things the terminal can ask the page to do. */
export type TerminalActions = {
  openProject: (i: number) => void;
  openNote: (i: number) => void;
  toggleTheme: () => void;
  setLang: (l: "en" | "rw" | "fr") => void;
  setSound: (on: boolean) => void;
  toggleKonami: () => void;
  copy: (text: string, label: string) => void;
  goto: (hash: string) => void;
  close: () => void;
};

type Line = { kind: "in" | "out" | "err" | "ok"; text: ReactNode };

const COMMANDS = ["help", "whoami", "ls", "projects", "open", "notes", "read", "cv", "hire", "contact", "email", "book", "socials", "stack", "experience", "date", "theme", "lang", "sound", "eyes", "konami", "coffee", "echo", "clear", "exit", "sudo"];
const PROMPT = "gilbert@kigali:~$";

const kigaliTime = () => new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Kigali", weekday: "short", hour: "2-digit", minute: "2-digit", day: "numeric", month: "short", year: "numeric" }).format(new Date());

export default function Terminal(a: TerminalActions) {
  const [lines, setLines] = useState<Line[]>([
    { kind: "ok", text: "Welcome to gilbert.sh — you found the secret terminal." },
    { kind: "out", text: "Type `help` to see what I can do. Esc or ` to close." },
  ]);
  const [value, setValue] = useState("");
  const [hist, setHist] = useState<string[]>([]);
  const [hi, setHi] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => { input.current?.focus(); }, []);
  useEffect(() => { body.current?.scrollTo({ top: body.current.scrollHeight }); }, [lines]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopImmediatePropagation(); a.close(); } };
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  }, [a]);

  const out = (...t: string[]) => t.map((x) => ({ kind: "out" as const, text: x }));
  const ok = (t: ReactNode): Line => ({ kind: "ok", text: t });
  const err = (t: ReactNode): Line => ({ kind: "err", text: t });

  const findProject = (q: string) => projects.findIndex((p, i) => p.slug === q || p.name.toLowerCase() === q || String(i + 1) === q);
  const findNote = (q: string) => notes.findIndex((n, i) => n.slug === q || String(i + 1) === q || n.slug.startsWith(q));

  const run = (raw: string): Line[] => {
    const cmdline = raw.trim();
    if (!cmdline) return [];
    const [cmd, ...args] = cmdline.split(/\s+/);
    const arg = args.join(" ").toLowerCase();
    switch (cmd.toLowerCase()) {
      case "help":
        return out(
          "whoami · ls · projects · open <name> · notes · read <n>",
          "cv · hire · contact · email · book · socials",
          "stack · experience · date · theme · lang <en|rw|fr> · sound <on|off>",
          "eyes · konami · coffee · echo · clear · exit",
          "…and maybe a sudo command or two.",
        );
      case "whoami":
        return [...out(`${site.name} — ${site.role.toLowerCase()} in ${site.location}.`, "Co-founder & software developer at ZEBRACODE and SwiftMarket.", `${yearsOfExperience()}+ years shipping payments, commerce, ERP/POS and cloud infrastructure.`), ok(`status: ${site.status.toLowerCase()} ●`)];
      case "ls":
        return out("projects/   notes/   cv.pdf   contact.txt   .secrets");
      case "cat":
        if (arg.includes("secret")) return [err("cat: .secrets: permission denied (nice try 👀)")];
        if (arg.includes("contact")) return run("contact");
        if (arg.includes("cv")) return run("cv");
        return [err(`cat: ${args[0] ?? ""}: no such file`)];
      case "projects":
        return [...out(...projects.map((p, i) => `${i + 1}. ${p.slug.padEnd(12)} ${p.type}`)), ok("open <name> to view one, e.g. `open swiftmarket`")];
      case "open":
      case "cd": {
        const i = findProject(arg.replace(/^projects\//, ""));
        if (i < 0) return [err(`open: ${arg || "?"}: no such project. Try \`projects\`.`)];
        setTimeout(() => { a.close(); a.openProject(i); }, 250);
        return [ok(`opening ${projects[i].name}…`)];
      }
      case "notes":
        return [...out(...notes.map((n, i) => `${i + 1}. ${n.title} (${n.read})`)), ok("read <n> to open one, e.g. `read 1`")];
      case "read": {
        const i = findNote(arg);
        if (i < 0) return [err("read: which note? Try `notes`.")];
        setTimeout(() => { a.close(); a.openNote(i); }, 250);
        return [ok(`opening “${notes[i].title}”…`)];
      }
      case "cv":
      case "resume":
        window.open(cvUrl(), "_blank", "noopener");
        return [ok("opening cv.pdf in a new tab…")];
      case "hire":
        setTimeout(() => { a.close(); a.goto("#contact"); }, 400);
        return [ok("Excellent decision. Taking you to the contact form…"), ...out(`or email ${site.email}`)];
      case "contact":
      case "email":
        a.copy(site.email, "Email address copied");
        return [...out(`email    ${site.email}  (copied)`, `github   ${site.github.replace("https://", "")}`, `linkedin ${site.linkedin.replace("https://", "")}`)];
      case "socials":
        return out(`github   ${site.github}`, `linkedin ${site.linkedin}`);
      case "book":
        if (!site.booking) return [err("book: no calendar link set yet")];
        window.open(site.booking, "_blank", "noopener");
        return [ok("opening a 15-minute slot on Cal.com…")];
      case "stack":
        return out(...stack.map((g) => `${g.group.padEnd(17)} ${g.items.join(", ")}`));
      case "experience":
        return out(`${yearsOfExperience()}+ years — Software Engineer at Algorithm Inc. / Ishyiga since Jun 2023.`, "Highlights: 600+ daily users, 99.9% uptime, UrubutoPay & RRA integrations.");
      case "date":
        return out(`${kigaliTime()} (Kigali, CAT)`);
      case "theme":
        a.toggleTheme();
        return [ok("theme switched.")];
      case "lang": {
        const l = arg as "en" | "rw" | "fr";
        if (!["en", "rw", "fr"].includes(l)) return [err("usage: lang <en|rw|fr>")];
        a.setLang(l);
        return [ok(l === "rw" ? "Murakoze! Ururimi rwahindutse." : l === "fr" ? "Langue changée. Merci !" : "Language set to English.")];
      }
      case "sound":
        if (arg !== "on" && arg !== "off") return [err("usage: sound <on|off>")];
        a.setSound(arg === "on");
        return [ok(`sound ${arg}.`)];
      case "eyes":
        setTimeout(() => lookAt(box.current), 50);
        return [ok("👀 they're looking at you now.")];
      case "konami":
        a.toggleKonami();
        return [ok("↑↑↓↓←→←→BA — secret theme toggled.")];
      case "coffee":
        return [err("418 I'm a teapot."), ...out("(but I run on Rwandan coffee ☕)")];
      case "echo":
        return out(args.join(" "));
      case "clear":
        setTimeout(() => setLines([]), 0);
        return [];
      case "exit":
      case "quit":
        setTimeout(a.close, 150);
        return [ok("bye 👋")];
      case "rm":
        return [err("rm: refusing to delete the portfolio. It took a while to build.")];
      case "sudo": {
        if (/^hire\s+gilbert/.test(arg)) {
          setTimeout(() => { a.close(); a.goto("#contact"); }, 1600);
          return [...out("[sudo] password for recruiter: ********"), ok("✔ Permission granted. Gilbert has been hired."), ...out("…well, almost. Let's make it official — opening the contact form.")];
        }
        setTimeout(() => lookAt(box.current, 2200), 50);
        return [err(`${args[0] ? args.join(" ") : "sudo"}: permission denied. This incident has been reported to the eyes. 👀`)];
      }
      default:
        return [err(`command not found: ${cmd}. Type \`help\`.`)];
    }
  };

  const submit = () => {
    const entered: Line = { kind: "in", text: value };
    const result = run(value); // run once, outside the state updater (it may open tabs)
    setLines((l) => [...l, entered, ...result]);
    if (value.trim()) setHist((h) => [...h, value]);
    setHi(-1);
    setValue("");
  };

  return (
    <motion.div ref={box} className="term" role="dialog" aria-label="Terminal" data-lenis-prevent
      initial={{ opacity: 0, y: 30, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.97 }}
      transition={{ type: "spring", stiffness: 380, damping: 30 }} onClick={() => input.current?.focus()}>
      <div className="term-bar"><i /><i /><i /><span>gilbert@kigali — zsh</span><button type="button" onClick={a.close} aria-label="Close terminal">×</button></div>
      <div className="term-body" ref={body}>
        {lines.map((l, i) => (
          <p key={i} className={"term-" + l.kind}>{l.kind === "in" ? <><b>{PROMPT}</b> {l.text}</> : l.text}</p>
        ))}
        <div className="term-input">
          <b>{PROMPT}</b>
          <input ref={input} value={value} onChange={(e) => setValue(e.target.value)} spellCheck={false} autoCapitalize="off" autoComplete="off" aria-label="Terminal command"
            onKeyDown={(e) => {
              if (e.key === "Enter") submit();
              else if (e.key === "ArrowUp") { e.preventDefault(); const n = hi < 0 ? hist.length - 1 : Math.max(0, hi - 1); if (hist[n] !== undefined) { setHi(n); setValue(hist[n]); } }
              else if (e.key === "ArrowDown") { e.preventDefault(); const n = hi + 1; if (n >= hist.length || hi < 0) { setHi(-1); setValue(""); } else { setHi(n); setValue(hist[n]); } }
              else if (e.key === "Tab") { e.preventDefault(); const m = COMMANDS.filter((c) => c.startsWith(value.trim())); if (m.length === 1) setValue(m[0] + " "); else if (m.length > 1) setLines((l) => [...l, { kind: "out", text: m.join("  ") }]); }
              else if (e.key === "l" && e.ctrlKey) { e.preventDefault(); setLines([]); }
            }} />
        </div>
      </div>
    </motion.div>
  );
}
