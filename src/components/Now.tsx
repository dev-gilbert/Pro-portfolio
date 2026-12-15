import { useEffect, useState } from "react";
import { hours, now } from "../data";
import Reveal from "./Reveal";

const KIGALI_OFFSET = 2; // Rwanda is UTC+2 all year (no daylight saving)

/** Days since a YYYY-MM-DD date, in Kigali time. */
const daysSince = (iso: string) => Math.floor((Date.now() - new Date(iso + "T00:00:00+02:00").getTime()) / 86400000);

function updatedLabel(iso: string) {
  const d = daysSince(iso);
  const date = new Date(iso + "T12:00:00Z").toLocaleDateString("en", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
  return d <= 0 ? `Updated today · ${date}` : d === 1 ? `Updated yesterday · ${date}` : d < 45 ? `Updated ${d} days ago · ${date}` : `Updated ${date}`;
}

/** What I'm doing right now; edit `now` in src/data.ts. */
export function NowSection() {
  return (
    <section className="now-section section-wrap" id="now" aria-labelledby="now-title">
      <Reveal className="now-inner">
        <div className="now-head">
          <p className="eyebrow">NOW</p>
          <h2 id="now-title">What I&rsquo;m doing <em>now.</em></h2>
          <p className="now-updated"><i aria-hidden="true" /> {updatedLabel(now.updated)}</p>
        </div>
        <dl className="now-list">
          {now.items.map((it) => (
            <div key={it.label} className="now-item"><dt>{it.label}</dt><dd>{it.text}</dd></div>
          ))}
        </dl>
      </Reveal>
    </section>
  );
}

/* ───────────────────────── Working hours ───────────────────────── */

/** Kigali wall-clock parts for a moment in time. */
function kigali(t: Date) {
  const k = new Date(t.getTime() + KIGALI_OFFSET * 3600000);
  return { day: k.getUTCDay(), hour: k.getUTCHours() + k.getUTCMinutes() / 60 };
}

function isWorking(t: Date) {
  const { day, hour } = kigali(t);
  if (hours.days.includes(day)) return hour >= hours.start && hour < hours.end;
  if (day === 6) return hour >= hours.start && hour < hours.saturdayEnd;
  return false;
}

/** Next moment (to the quarter hour) when I'm working again. */
function nextStart(t: Date) {
  const x = new Date(Math.ceil(t.getTime() / 900000) * 900000);
  for (let i = 0; i < 4 * 24 * 8; i++, x.setTime(x.getTime() + 900000)) if (isWorking(x)) return x;
  return x;
}

export function replyMessage(t = new Date()) {
  const kTime = t.toLocaleTimeString("en", { hour: "numeric", minute: "2-digit", timeZone: hours.tz });
  if (isWorking(t)) return { on: true, text: `It’s ${kTime} in Kigali. I’m around and usually reply within a few hours.` };
  const start = nextStart(t);
  const sameDayK = start.toLocaleDateString("en", { timeZone: hours.tz }) === t.toLocaleDateString("en", { timeZone: hours.tz });
  const tomorrowK = start.toLocaleDateString("en", { timeZone: hours.tz }) === new Date(t.getTime() + 86400000).toLocaleDateString("en", { timeZone: hours.tz });
  const when = sameDayK ? "later this morning" : tomorrowK ? "tomorrow morning" : `on ${start.toLocaleDateString("en", { weekday: "long", timeZone: hours.tz })}`;
  // The visitor's own clock for that moment, when they're in another time zone.
  const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const sameOffset = new Date(t).toLocaleString("en", { timeZone: localTz }) === new Date(t).toLocaleString("en", { timeZone: hours.tz });
  const yours = sameOffset ? "" : ` (around ${start.toLocaleString("en", { weekday: tomorrowK || sameDayK ? undefined : "short", hour: "numeric", minute: "2-digit" })} your time)`;
  return { on: false, text: `It’s ${kTime} in Kigali, so I’ll reply ${when}${yours}.` };
}

/** "It's 9:12 PM in Kigali, so I'll reply tomorrow morning", refreshed every minute. */
export function WorkingHours() {
  const [msg, setMsg] = useState(() => replyMessage());
  useEffect(() => {
    const id = window.setInterval(() => setMsg(replyMessage()), 60000);
    return () => window.clearInterval(id);
  }, []);
  return <p className={"working-hours" + (msg.on ? " is-on" : "")} aria-live="polite"><i aria-hidden="true" />{msg.text}</p>;
}
