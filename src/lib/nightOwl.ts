import { useEffect, useState } from "react";
import { nightOwl } from "../data";

const preview = () => { try { return new URLSearchParams(location.search).has("nightowl"); } catch { return false; } };

/** True when the visitor's local hour is inside the night-owl window. */
export function isNightOwl(d = new Date()) {
  if (!nightOwl.enabled) return false;
  if (preview()) return true;
  const h = d.getHours(), { from, to } = nightOwl;
  return from <= to ? h >= from && h < to : h >= from || h < to;
}

/** The visitor's local time, e.g. "12:28 AM" (or "00:28", following their locale). */
export const localTime = (d = new Date()) => d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });

/** Night-owl state plus the visitor's time, re-checked every 30 seconds. */
export function useNightOwl() {
  const [state, set] = useState(() => ({ on: isNightOwl(), time: localTime() }));
  useEffect(() => {
    const id = window.setInterval(() => set({ on: isNightOwl(), time: localTime() }), 30000);
    return () => window.clearInterval(id);
  }, []);
  return state;
}
