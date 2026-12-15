/**
 * Rough "is this a slower device?" check, used to switch off the most expensive effects.
 * True for data-saver connections, ≤4 CPU cores with a touch screen, or ≤4 GB of memory.
 */
export const isLowPower = (() => {
  if (typeof navigator === "undefined") return false;
  const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const coarse = typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches;
  return n.connection?.saveData === true || (coarse && (navigator.hardwareConcurrency ?? 8) <= 4) || (n.deviceMemory ?? 8) <= 4;
})();

if (isLowPower && typeof document !== "undefined") document.documentElement.classList.add("low-power");
