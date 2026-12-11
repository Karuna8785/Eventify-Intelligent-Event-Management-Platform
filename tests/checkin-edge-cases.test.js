import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';

const tempDbPath = path.join(os.tmpdir(), `eventify-checkin-edge-${Date.now()}.json`);
process.env.EVENTIFY_DATA_FILE = tempDbPath;

const { seedDatabaseIfEmpty } = await import('../server/db/seed.js');
const { validateAndCheckIn } = await import('../server/services/checkinService.js');

before(async () => {
  await seedDatabaseIfEmpty();
});

after(() => {
  if (fs.existsSync(tempDbPath)) fs.unlinkSync(tempDbPath);
});

describe('QR Check-In Edge Cases & Security', () => {
  const staff = { id: 'usr-org-1', name: 'Marcus Sterling', role: 'organizer' };

  it('blocks unknown ticket codes', () => {
    const res = validateAndCheckIn({ qrInput: 'EVT-DOESNOTEXIST' }, staff);
    assert.equal(res.valid, false);
    assert.equal(res.result, 'not_found');
  });

  it('blocks ticket scanned for wrong event', () => {
    const res = validateAndCheckIn(
      { qrInput: 'EVT-FS2026', eventId: 'evt-synthwave-night' },
      staff
    );
    assert.equal(res.valid, false);
    assert.equal(res.result, 'wrong_event');
  });

  it('rejects tampered JSON QR payloads', () => {
    const res = validateAndCheckIn(
      {
        qrInput: JSON.stringify({
          v: 1,
          code: 'EVT-FS2026',
          bid: 'bkg-seed-1',
          eid: 'evt-summit-2026',
          uid: 'usr-att-1',
          sig: 'deadbeef0000000000000000',
        }),
      },
      staff
    );
    assert.equal(res.valid, false);
    assert.equal(res.result, 'invalid_signature');
  });
});
