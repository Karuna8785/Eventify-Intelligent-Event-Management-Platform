import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildQrPayload, verifyQrPayload } from '../server/services/qrService.js';

describe('QR Cryptographic Signing & Tamper Detection', () => {
  const booking = {
    id: 'bkg-qr-test',
    ticketCode: 'EVT-TEST99',
    eventId: 'evt-123',
    userId: 'usr-456',
    ticketCategory: 'premium',
    quantity: 2,
  };

  it('verifies an untampered HMAC-signed QR payload', () => {
    const payload = buildQrPayload(booking);
    const result = verifyQrPayload(payload);
    assert.equal(result.valid, true);
    assert.equal(result.ticketCode, 'EVT-TEST99');
    assert.equal(result.bookingId, 'bkg-qr-test');
  });

  it('rejects a tampered QR payload with altered bookingId or quantity', () => {
    const payload = JSON.parse(buildQrPayload(booking));
    payload.bid = 'bkg-hijacked';
    const result = verifyQrPayload(JSON.stringify(payload));
    assert.equal(result.valid, false);
    assert.equal(result.tampered, true);
  });

  it('supports manual ticket code fallback lookup', () => {
    const result = verifyQrPayload('evt-test99');
    assert.equal(result.valid, true);
    assert.equal(result.manualLookup, true);
    assert.equal(result.ticketCode, 'EVT-TEST99');
  });
});
