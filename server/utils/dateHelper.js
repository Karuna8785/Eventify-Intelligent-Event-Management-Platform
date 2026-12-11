/**
 * Date & time utility helpers for Eventify backend services.
 */

export function hoursBetween(startIso, endIso = new Date().toISOString()) {
  const startMs = new Date(startIso).getTime();
  const endMs = new Date(endIso).getTime();
  if (Number.isNaN(startMs) || Number.isNaN(endMs)) return 0;
  return (startMs - endMs) / (1000 * 60 * 60);
}

export function isFutureDate(isoString) {
  const ms = new Date(isoString).getTime();
  return !Number.isNaN(ms) && ms > Date.now();
}

export function toMonthKey(isoString) {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return 'unknown';
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}
