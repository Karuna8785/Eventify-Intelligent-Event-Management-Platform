import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { formatCurrency, getRefundPolicyPreview } from '../src/utils/formatters.js';
import { validateEmail, validateEventForm } from '../src/utils/validators.js';
import { formatTicketDisplayCode, parseQrPayloadSafe } from '../src/utils/qrHelpers.js';

describe('Client Utilities, Formatters & Validators', () => {
  it('formats currency amounts cleanly', () => {
    assert.equal(formatCurrency(120), '$120');
    assert.equal(formatCurrency(49.5), '$49.50');
  });

  it('validates email and event form fields', () => {
    assert.equal(validateEmail('user@eventify.io'), true);
    assert.equal(validateEmail('invalid-email'), false);

    const errors = validateEventForm({ title: 'Hi', description: 'Short', venue: '', location: '', startDate: '' });
    assert.ok(errors.title);
    assert.ok(errors.description);
    assert.ok(errors.venue);
  });

  it('parses QR JSON payloads and manual ticket codes', () => {
    const manual = parseQrPayloadSafe('evt-abc123');
    assert.equal(manual.manualCode, 'EVT-ABC123');
    assert.equal(formatTicketDisplayCode(' evt-999 '), 'EVT-999');

    const json = parseQrPayloadSafe(JSON.stringify({ code: 'EVT-1', bid: 'bkg-1' }));
    assert.equal(json.code, 'EVT-1');
  });

  it('computes client-side refund policy preview', () => {
    const future = new Date(Date.now() + 72 * 3600 * 1000).toISOString();
    const preview = getRefundPolicyPreview(future, 100);
    assert.equal(preview.percent, 100);
    assert.equal(preview.amount, 100);
  });
});
