/**
 * Client-side QR payload inspection & digital pass helpers.
 */

export function parseQrPayloadSafe(rawString) {
  if (!rawString || typeof rawString !== 'string') return null;
  const trimmed = rawString.trim();
  if (!trimmed.startsWith('{')) {
    return { manualCode: trimmed.toUpperCase() };
  }
  try {
    const parsed = JSON.parse(trimmed);
    if (!parsed.code || !parsed.bid) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function formatTicketDisplayCode(code) {
  if (!code) return 'EVT-XXXXXX';
  return String(code).trim().toUpperCase();
}
