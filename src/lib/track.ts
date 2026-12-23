/**
 * Anonymous visit counting for `admin stats`: an event name and nothing else.
 * No cookies, no IDs, no IP stored. Do Not Track and localhost are skipped.
 */
const on = typeof window !== "undefined" && !/^(localhost|127\.|0\.0\.0\.0)/.test(location.hostname) && navigator.doNotTrack !== "1";
const sent = new Set<string>();

export function track(event: string, once = true) {
  if (!on || (once && sent.has(event))) return;
  sent.add(event);
  const body = JSON.stringify({ e: event, ref: event === "view" ? document.referrer : undefined });
  try {
    if (!navigator.sendBeacon?.("/api/track", new Blob([body], { type: "application/json" })))
      void fetch("/api/track", { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(() => {});
  } catch { /* counting must never break the page */ }
}

/** Count the page view once per tab session. */
export function trackView() {
  try { if (sessionStorage.getItem("counted")) return; sessionStorage.setItem("counted", "1"); } catch { /* private mode */ }
  track("view");
}
