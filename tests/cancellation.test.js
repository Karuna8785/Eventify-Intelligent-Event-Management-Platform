import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { calculateRefundPolicy } from '../server/services/bookingService.js';

describe('Cancellation & Refund Policy Rules', () => {
  const sampleBooking = { totalAmount: 200 };

  it('grants 100% refund when cancelled 48+ hours before event', () => {
    const startDate = new Date(Date.now() + 72 * 3600 * 1000).toISOString();
    const policy = calculateRefundPolicy({ startDate }, sampleBooking);
    assert.equal(policy.refundPercent, 100);
    assert.equal(policy.refundAmount, 200);
  });

  it('grants 50% partial refund when cancelled between 24 and 48 hours before event', () => {
    const startDate = new Date(Date.now() + 36 * 3600 * 1000).toISOString();
    const policy = calculateRefundPolicy({ startDate }, sampleBooking);
    assert.equal(policy.refundPercent, 50);
    assert.equal(policy.refundAmount, 100);
  });

  it('grants 0% refund when cancelled under 24 hours before event', () => {
    const startDate = new Date(Date.now() + 6 * 3600 * 1000).toISOString();
    const policy = calculateRefundPolicy({ startDate }, sampleBooking);
    assert.equal(policy.refundPercent, 0);
    assert.equal(policy.refundAmount, 0);
  });
});
