import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';

const tempDbPath = path.join(os.tmpdir(), `eventify-att-${Date.now()}.json`);
process.env.EVENTIFY_DATA_FILE = tempDbPath;

const { seedDatabaseIfEmpty } = await import('../server/db/seed.js');
const { listAttendees } = await import('../server/services/bookingService.js');

before(async () => {
  await seedDatabaseIfEmpty();
});

after(() => {
  if (fs.existsSync(tempDbPath)) fs.unlinkSync(tempDbPath);
});

describe('Attendee Management & Filtering', () => {
  it('lists attendees scoped to organizer events', () => {
    const all = listAttendees({ organizerId: 'usr-org-1', actorRole: 'organizer' });
    assert.ok(all.length >= 4);
  });

  it('filters attendees by check-in status and search term', () => {
    const checkedIn = listAttendees({
      organizerId: 'usr-org-1',
      actorRole: 'organizer',
      status: 'checked_in',
    });
    assert.ok(checkedIn.every((a) => a.status === 'checked_in'));

    const searchRes = listAttendees({
      organizerId: 'usr-org-1',
      actorRole: 'organizer',
      search: 'Karuna',
    });
    assert.ok(searchRes.some((a) => a.attendeeName.includes('Karuna')));
  });
});
