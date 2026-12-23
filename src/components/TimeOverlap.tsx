import { useMemo, useState } from "react";
import { hours } from "../data";

const ZONES = ["America/Los_Angeles", "America/New_York", "America/Toronto", "Europe/London", "Europe/Berlin", "Europe/Paris", "Europe/Amsterdam", "Africa/Lagos", "Africa/Nairobi", "Africa/Johannesburg", "Asia/Dubai", "Asia/Kolkata", "Asia/Singapore", "Australia/Sydney"];
const pretty = (z: string) => z.split("/").pop()!.replace(/_/g, " ");

/** Minutes east of UTC for a zone, today. */
function offset(zone: string) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(new Date());
  const v = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  const asUtc = Date.UTC(v("year"), v("month") - 1, v("day"), v("hour"), v("minute"));
  return Math.round((asUtc - Math.floor(Date.now() / 60000) * 60000) / 60000);
}
const fmt = (min: number) => { const m = ((min % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; };

/** "Your 9–5 overlaps 6 h with Gilbert's working day", from the visitor's own time zone. */
export default function TimeOverlap() {
  const mine = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/London", []);
  const [zone, setZone] = useState(mine);
  const { overlap, from, to, diff } = useMemo(() => {
    const k = offset(hours.tz), z = offset(zone);
    // Both working days in UTC minutes: Gilbert's hours.start–hours.end, the visitor's 09:00–17:00.
    const gS = hours.start * 60 - k, gE = hours.end * 60 - k, vS = 9 * 60 - z, vE = 17 * 60 - z;
    // Try neighbouring days too, so far-away zones still find their overlap.
    let best = { o: 0, s: 0, e: 0 };
    for (const shift of [-1440, 0, 1440]) {
      const s = Math.max(gS, vS + shift), e = Math.min(gE, vE + shift);
      if (e - s > best.o) best = { o: e - s, s, e };
    }
    return { overlap: best.o, from: best.s + z, to: best.e + z, diff: (z - k) / 60 };
  }, [zone]);
  const h = Math.round((overlap / 60) * 2) / 2;
  const options = ZONES.includes(mine) ? ZONES : [mine, ...ZONES];
  return (
    <div className="tz-overlap">
      <label>
        <span>Your time zone</span>
        <select value={zone} onChange={(e) => setZone(e.target.value)}>
          {options.map((z) => <option key={z} value={z}>{pretty(z)}{z === mine ? " (yours)" : ""}</option>)}
        </select>
      </label>
      <p className="tz-result">
        {overlap > 0
          ? <>Your 9–5 overlaps <strong>{h} h</strong> with Gilbert's working day: <strong>{fmt(from)}–{fmt(to)}</strong> your time.</>
          : <>No overlap with a 9–5 here, but Gilbert can shift hours for the right team.</>}
      </p>
      <div className="tz-bar" aria-hidden="true"><i style={{ left: `${(((from % 1440) + 1440) % 1440) / 14.4}%`, width: `${overlap / 14.4}%` }} /></div>
      <p className="tz-note">Kigali is {diff === 0 ? "in your time zone" : `${Math.abs(diff)} h ${diff > 0 ? "behind" : "ahead of"} you`} · CAT, UTC+2, no daylight saving.</p>
    </div>
  );
}
