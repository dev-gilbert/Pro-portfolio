import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { projects, site, stack, yearsOfExperience, cvUrl } from "../data";
import { notes } from "../notes";
import { lookAt } from "./Eyes";
import { setHiddenHashes } from "../lib/github";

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
type AdminAction = { action: "hide" | "show" | "list" | "hide-all" | "show-all"; repo?: string }
  | { action: "messages" } | { action: "read" | "delete"; n: number } | { action: "stats"; days: number };

/** Kept in memory for this tab only (never written to storage). */
const adminPassword: { current: string | null } = { current: null };

type MsgSummary = { id: string; at: string; name: string; email: string; preview: string; read: boolean };
type Msg = { id: string; at: string; name: string; email: string; message: string; read: boolean };
/** Message ids from the last `admin messages`, so `admin read 2` knows which one #2 is. */
let lastList: string[] = [];

const when = (iso: string) => new Date(iso).toLocaleString("en", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/** Call /api/messages with the admin password. */
async function adminMessages(password: string, body: { action: "list" | "read" | "delete"; id?: string }) {
  const r = await fetch("/api/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${password}` },
    body: JSON.stringify(body),
  });
  const data = await r.json().catch(() => ({}));
  return { status: r.status, data: data as { total?: number; unread?: number; messages?: MsgSummary[]; message?: Msg; error?: string } };
}

type Stats = { days: number; from: string; to: string; totals: Record<string, number>; daily: number[]; cases: [string, number][]; countries: [string, number][]; referrers: [string, number][]; error?: string };

/** Call /api/stats with the admin password. */
async function adminStats(password: string, days: number) {
  const r = await fetch("/api/stats", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${password}` },
    body: JSON.stringify({ days }),
  });
  return { status: r.status, data: (await r.json().catch(() => ({}))) as Stats };
}

const SPARK = " ▁▂▃▄▅▆▇█";
const spark = (xs: number[]) => { const max = Math.max(1, ...xs); return xs.map((x) => SPARK[Math.round((x / max) * 8)]).join(""); };
const flag = (cc: string) => cc.replace(/./g, (c) => String.fromCodePoint(127397 + c.charCodeAt(0)));

/** Call /api/hidden with the admin password. */
async function admin(password: string, body: AdminAction) {
  const r = await fetch("/api/hidden", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${password}` },
    body: JSON.stringify(body),
  });
  const data = await r.json().catch(() => ({}));
  return { status: r.status, data: data as { all?: boolean; names?: string[]; hidden?: string[]; error?: string } };
}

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
  // Admin: the password lives only in memory, until the tab is closed or `admin logout`.
  const password = adminPassword;
  const [askPassword, setAskPassword] = useState<AdminAction | null>(null);
  const [busy, setBusy] = useState(false);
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
      case "admin": {
        const [sub, name] = [args[0]?.toLowerCase(), args[1]];
        if (sub === "logout") { password.current = null; return [ok("Logged out of admin.")]; }
        const n = Number(name);
        const act: AdminAction | null =
          sub === "messages" || sub === "msgs" || sub === "inbox" ? { action: "messages" }
          : (sub === "read" || sub === "delete") && Number.isInteger(n) && n > 0 ? { action: sub, n }
          : (sub === "hide" || sub === "show") && /^(all|--all|\*)$/i.test(name ?? "") ? { action: sub === "hide" ? "hide-all" : "show-all" }
          : (sub === "hide" || sub === "show") && name ? { action: sub, repo: name.replace(/^.*github\.com\/[^/]+\//, "").replace(/\/$/, "") }
          : sub === "hidden" || sub === "list" ? { action: "list" }
          : sub === "stats" || sub === "analytics" ? { action: "stats", days: Math.min(Math.max(Number(name) || 30, 1), 365) } : null;
        if (!act) return out("admin hide <repo>   hide a repo from the site", "admin show <repo>   show it again", "admin hide all      hide every repo, including future ones", "admin show all      show everything again", "admin hidden        list hidden repos", "admin messages      messages from the contact form", "admin read <n>      read message n", "admin delete <n>    delete message n", "admin stats [days]  visits, CV downloads, top case studies (default 30 days)", "admin logout        forget the password");
        if (password.current) { void doAdmin(act, password.current); return []; }
        setTimeout(() => setAskPassword(act), 0);
        return out("Admin access needed.");
      }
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

  const print = (...l: Line[]) => setLines((x) => [...x, ...l]);

  const doMessages = async (act: Extract<AdminAction, { action: "messages" | "read" | "delete" }>, pw: string) => {
    if (act.action !== "messages" && !lastList[act.n - 1]) {
      print(err(lastList.length ? `There's no message #${act.n}. Run admin messages to see the list.` : "Run admin messages first, then admin read <n>."));
      return;
    }
    const { status, data } = act.action === "messages"
      ? await adminMessages(pw, { action: "list" })
      : await adminMessages(pw, { action: act.action, id: lastList[act.n - 1] });
    if (status === 401 || status === 429) { password.current = null; print(err(data.error ?? "Not allowed.")); return; }
    if (status !== 200) { print(err(data.error ?? `Something went wrong (${status}).`)); return; }
    password.current = pw;

    if (act.action === "messages") {
      const list = data.messages ?? [];
      lastList = list.map((m) => m.id);
      if (!list.length) { print(...out("No messages yet.")); return; }
      print(ok(`${data.total} message${data.total === 1 ? "" : "s"}${data.unread ? `, ${data.unread} new` : ""}${(data.total ?? 0) > list.length ? ` (newest ${list.length} shown)` : ""}`));
      print(...list.map((m, i) => ({ kind: "out" as const, text: (
        <span className={"term-msg" + (m.read ? "" : " is-new")}>
          <b>{String(i + 1).padStart(2, " ")}</b> {m.read ? " " : "•"} <span>{when(m.at)}</span> <strong>{m.name}</strong> <em>{m.preview}{m.preview.length >= 70 ? "…" : ""}</em>
        </span>) })));
      print(...out("admin read <n> to open one."));
    } else if (act.action === "read" && data.message) {
      const m = data.message;
      print({ kind: "out", text: (
        <span className="term-msg-full">
          <span>#{act.n} · {when(m.at)}</span>
          <strong>{m.name} &lt;<a href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your message on my portfolio")}`}>{m.email}</a>&gt;</strong>
          <span className="term-msg-body">{m.message}</span>
        </span>) });
      print(...out(`Reply: click the email above · admin delete ${act.n} to remove it`));
    } else if (act.action === "delete") {
      lastList = lastList.filter((_, i) => i !== act.n - 1);
      print(ok(`✔ Message #${act.n} deleted. ${data.total} left. (Numbers changed: run admin messages again.)`));
    }
  };

  const doStats = async (days: number, pw: string) => {
    const { status, data } = await adminStats(pw, days);
    if (status === 401 || status === 429) { password.current = null; print(err(data.error ?? "Not allowed.")); return; }
    if (status !== 200) { print(err(data.error ?? `Something went wrong (${status}).`)); return; }
    password.current = pw;
    const t = data.totals;
    const n = (k: string) => (t[k] ?? 0).toLocaleString("en");
    const views = data.daily.reduce((a, b) => a + b, 0);
    if (!views && !Object.keys(t).length) { print(...out(`No visits counted in the last ${data.days} days yet. Counting starts once this version is live.`)); return; }
    print(ok(`Last ${data.days} days (${data.from} → ${data.to})`));
    print({ kind: "out", text: <span className="term-stats"><b>views</b> {spark(data.daily)} {views.toLocaleString("en")}</span> });
    print(...out(
      `recruiter mode ${n("recruiter")} · CV downloads ${n("cv")} · job matches ${n("match")}`,
      `questions asked ${n("ask")} · contacts saved ${n("vcard")} · call bookings ${n("book")}`,
    ));
    if (data.cases.length) print(...out("case studies: " + data.cases.map(([k, v]) => `${k} ${v}`).join(" · ")));
    if (data.countries.length) print(...out("countries: " + data.countries.map(([k, v]) => `${flag(k)} ${k} ${v}`).join(" · ")));
    if (data.referrers.length) print(...out("came from: " + data.referrers.map(([k, v]) => `${k} ${v}`).join(" · ")));
  };

  const doAdmin = async (act: AdminAction, pw: string) => {
    setBusy(true);
    try {
      if (act.action === "messages" || act.action === "read" || act.action === "delete") { await doMessages(act, pw); return; }
      if (act.action === "stats") { await doStats(act.days, pw); return; }
      const { status, data } = await admin(pw, act);
      if (status === 401 || status === 429) { password.current = null; print(err(data.error ?? "Not allowed.")); return; }
      if (status !== 200) { print(err(data.error ?? `Something went wrong (${status}).`)); return; }
      password.current = pw;
      if (data.hidden) setHiddenHashes(data.hidden, !!data.all);
      const names = data.names ?? [];
      if (act.action === "hide") print(ok(`✔ ${act.repo} is hidden from the site.`));
      if (act.action === "show") print(ok(`✔ ${act.repo} can be shown again (if it's tagged or in the archive).`));
      if (act.action === "hide-all") print(ok("✔ Every repo is hidden, including ones you create later. `admin show all` to undo."));
      if (act.action === "show-all") print(ok("✔ Everything is visible again (repos that are tagged or in the archive)."));
      if (data.all && act.action !== "hide-all") print(...out("hide all is ON: every repo is hidden. `admin show all` to undo."));
      else if (!data.all || names.length) print(...out(names.length ? `hidden${data.all ? " individually" : ""}: ${names.join(", ")}` : "No repos are hidden from the terminal."));
    } catch {
      print(err("Couldn't reach the server. Check your connection."));
    } finally {
      setBusy(false);
      setTimeout(() => input.current?.focus(), 0);
    }
  };

  const submitPassword = () => {
    const act = askPassword!;
    const pw = value;
    setAskPassword(null);
    setValue("");
    print({ kind: "in", text: "password: " + "•".repeat(Math.min(pw.length, 16)) });
    if (!pw) { print(err("Cancelled.")); return; }
    void doAdmin(act, pw);
  };

  const submit = () => {
    if (busy) return;
    if (askPassword) { submitPassword(); return; }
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
        {busy && <p className="term-out">…</p>}
        <div className="term-input">
          <b>{askPassword ? "password:" : PROMPT}</b>
          <input ref={input} value={value} onChange={(e) => setValue(e.target.value)} spellCheck={false} autoCapitalize="off" autoComplete={askPassword ? "current-password" : "off"}
            type={askPassword ? "password" : "text"} aria-label={askPassword ? "Admin password" : "Terminal command"}
            onKeyDown={(e) => {
              if (askPassword && e.key !== "Enter") return;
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
