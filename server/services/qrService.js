import crypto from 'node:crypto';
import QRCode from 'qrcode';
import { ENV } from '../config/env.js';

/**
 * Generates an HMAC-SHA256 signature for a ticket QR payload so forged codes are rejected.
 */
export function signTicketPayload({ ticketCode, bookingId, eventId, userId }) {
  const canonical = `${ticketCode}|${bookingId}|${eventId}|${userId}`;
  return crypto
    .createHmac('sha256', ENV.QR_HMAC_SECRET)
    .update(canonical)
    .digest('hex')
    .slice(0, 24);
}

/**
 * Builds the structured JSON string encoded inside the QR code.
 */
export function buildQrPayload(booking) {
  const signature = signTicketPayload({
    ticketCode: booking.ticketCode,
    bookingId: booking.id,
    eventId: booking.eventId,
    userId: booking.userId,
  });

  return JSON.stringify({
    v: 1,
    code: booking.ticketCode,
    bid: booking.id,
    eid: booking.eventId,
    uid: booking.userId,
    tier: booking.ticketCategory,
    qty: booking.quantity,
    sig: signature,
  });
}

/**
 * Verifies a scanned QR payload string or ticket code.
 */
export function verifyQrPayload(rawInput) {
  if (!rawInput || typeof rawInput !== 'string') {
    return { valid: false, reason: 'Empty QR input' };
  }

  const trimmed = rawInput.trim();
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (!parsed.code || !parsed.bid || !parsed.eid || !parsed.uid || !parsed.sig) {
        return { valid: false, reason: 'Incomplete QR payload fields' };
      }
      const expectedSig = signTicketPayload({
        ticketCode: parsed.code,
        bookingId: parsed.bid,
        eventId: parsed.eid,
        userId: parsed.uid,
      });
      const sigBuffer = Buffer.from(String(parsed.sig));
      const expectedBuffer = Buffer.from(expectedSig);
      if (
        sigBuffer.length !== expectedBuffer.length ||
        !crypto.timingSafeEqual(sigBuffer, expectedBuffer)
      ) {
        return { valid: false, reason: 'Invalid cryptographic QR signature', tampered: true };
      }
      return {
        valid: true,
        ticketCode: parsed.code,
        bookingId: parsed.bid,
        eventId: parsed.eid,
        userId: parsed.uid,
      };
    } catch {
      return { valid: false, reason: 'Malformed JSON QR payload' };
    }
  }

  // Fallback: manual entry by ticketCode (e.g. EVT-XXXXXX)
  return {
    valid: true,
    manualLookup: true,
    ticketCode: trimmed.toUpperCase(),
  };
}

/**
 * Generates a PNG Data URL and SVG string for a booking's QR code
 * styled in the Eventify deep-purple palette (#24103D on #F3E8FF).
 */
export async function generateQrAssets(qrPayloadString) {
  const options = {
    errorCorrectionLevel: 'M',
    margin: 2,
    width: 280,
    color: {
      dark: '#24103D',
      light: '#F3E8FF',
    },
  };

  const [dataUrl, svg] = await Promise.all([
    QRCode.toDataURL(qrPayloadString, options),
    QRCode.toString(qrPayloadString, { ...options, type: 'svg' }),
  ]);

  return { dataUrl, svg };
}

/**
 * Generates a standalone printable HTML digital ticket pass for download.
 */
export function buildDownloadableTicketHtml({ booking, event, user, qrDataUrl }) {
  const eventDate = new Date(event.startDate).toLocaleString('en-US', {
    dateStyle: 'full',
    timeStyle: 'short',
  });

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Eventify Digital Pass - ${booking.ticketCode}</title>
  <style>
    body {
      margin: 0;
      padding: 40px 20px;
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      background: #24103D;
      color: #F3E8FF;
      display: flex;
      justify-content: center;
    }
    .pass {
      width: 100%;
      max-width: 680px;
      background: linear-gradient(145deg, #4B1E7A 0%, #24103D 100%);
      border: 2px solid #A56DE2;
      border-radius: 24px;
      overflow: hidden;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
    }
    .pass-header {
      background: linear-gradient(90deg, #7038A5, #A56DE2);
      padding: 24px 32px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .brand { font-size: 22px; font-weight: 800; letter-spacing: 0.5px; color: #F3E8FF; }
    .badge {
      background: #24103D;
      color: #D6B6F5;
      padding: 6px 14px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
    }
    .pass-body {
      padding: 32px;
      display: grid;
      grid-template-columns: 1fr 220px;
      gap: 28px;
      align-items: center;
    }
    h1 { margin: 0 0 12px; font-size: 26px; color: #F3E8FF; }
    .meta { margin: 8px 0; color: #D6B6F5; font-size: 14px; line-height: 1.5; }
    .meta strong { color: #F3E8FF; }
    .qr-box {
      background: #F3E8FF;
      padding: 14px;
      border-radius: 16px;
      text-align: center;
      border: 2px solid #D6B6F5;
    }
    .qr-box img { width: 100%; height: auto; display: block; border-radius: 8px; }
    .code {
      margin-top: 10px;
      font-family: monospace;
      font-weight: 700;
      font-size: 13px;
      color: #24103D;
    }
    .pass-footer {
      border-top: 1px dashed #A56DE2;
      padding: 16px 32px;
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      color: #D6B6F5;
    }
    @media print {
      body { background: #fff; padding: 0; }
      .pass { box-shadow: none; }
    }
  </style>
</head>
<body>
  <article class="pass">
    <header class="pass-header">
      <div class="brand">EVENTIFY DIGITAL PASS</div>
      <div class="badge">${booking.ticketCategory.toUpperCase()} &bull; ${booking.quantity}x</div>
    </header>
    <div class="pass-body">
      <div>
        <h1>${event.title}</h1>
        <p class="meta"><strong>Attendee:</strong> ${user.name} (${user.email})</p>
        <p class="meta"><strong>Date & Time:</strong> ${eventDate}</p>
        <p class="meta"><strong>Venue:</strong> ${event.venue}, ${event.location}</p>
        <p class="meta"><strong>Total Paid:</strong> $${Number(booking.totalAmount).toFixed(2)}</p>
        <p class="meta"><strong>Status:</strong> ${booking.status.toUpperCase()}</p>
      </div>
      <div class="qr-box">
        <img src="${qrDataUrl}" alt="Ticket QR Code" />
        <div class="code">${booking.ticketCode}</div>
      </div>
    </div>
    <footer class="pass-footer">
      <span>Booking ID: ${booking.id}</span>
      <span>Present this QR code at the venue entrance for instant validation</span>
    </footer>
  </article>
</body>
</html>`;
}
