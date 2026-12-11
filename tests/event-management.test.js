import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';

const tempDbPath = path.join(os.tmpdir(), `eventify-evmgmt-${Date.now()}.json`);
process.env.EVENTIFY_DATA_FILE = tempDbPath;

const { seedDatabaseIfEmpty } = await import('../server/db/seed.js');
const { cancelEvent, createEvent, updateEvent } = await import('../server/services/eventService.js');
const { createBooking } = await import('../server/services/bookingService.js');
const { listUserNotifications } = await import('../server/services/notificationService.js');

before(async () => {
  await seedDatabaseIfEmpty();
});

after(() => {
  if (fs.existsSync(tempDbPath)) fs.unlinkSync(tempDbPath);
});

describe('Event Lifecycle Management & Attendee Refunds', () => {
  const organizer = { id: 'usr-org-1', name: 'Marcus Sterling', role: 'organizer' };
  const attendee = { id: 'usr-att-1', name: 'Karuna Sharma', email: 'attendee@eventify.io', role: 'attendee' };

  it('creates, updates, and cancels an event with automatic attendee refund alert', async () => {
    const created = createEvent(
      {
        title: 'Lifecycle Test Conference',
        description: 'Testing create, update, and organizer cancellation alerts.',
        category: 'Technology',
        venue: 'Grand Hall',
        location: 'Seattle, WA',
        startDate: new Date(Date.now() + 120 * 3600 * 1000).toISOString(),
      },
      organizer
    );

    const updated = updateEvent(created.id, { title: 'Lifecycle Test Conference v2' }, organizer);
    assert.equal(updated.title, 'Lifecycle Test Conference v2');

    await createBooking(
      { eventId: created.id, tierId: updated.ticketTiers[0].id, quantity: 1 },
      attendee
    );

    const cancelled = cancelEvent(created.id, organizer, 'Venue maintenance');
    assert.equal(cancelled.status, 'cancelled');

    const inbox = listUserNotifications(attendee.id);
    assert.ok(inbox.notifications.some((n) => n.title.includes('Event Cancelled')));
  });
});
