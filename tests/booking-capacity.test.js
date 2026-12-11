import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';

const tempDbPath = path.join(os.tmpdir(), `eventify-capacity-${Date.now()}.json`);
process.env.EVENTIFY_DATA_FILE = tempDbPath;

const { seedDatabaseIfEmpty } = await import('../server/db/seed.js');
const { createEvent, getEventById } = await import('../server/services/eventService.js');
const { cancelBooking, createBooking } = await import('../server/services/bookingService.js');

before(async () => {
  await seedDatabaseIfEmpty();
});

after(() => {
  if (fs.existsSync(tempDbPath)) fs.unlinkSync(tempDbPath);
});

describe('Ticket Capacity & Cancellation Release', () => {
  const organizer = { id: 'usr-org-1', name: 'Marcus Sterling', role: 'organizer' };
  const attendee = {
    id: 'usr-att-1',
    name: 'Karuna Sharma',
    email: 'attendee@eventify.io',
    role: 'attendee',
  };

  it('prevents overbooking beyond tier capacity and restores capacity on cancel', async () => {
    const ev = createEvent(
      {
        title: 'Capacity Guard Workshop',
        description: 'Testing strict capacity limits and cancellation release.',
        category: 'Workshops & Training',
        venue: 'Room 101',
        location: 'Austin, TX',
        startDate: new Date(Date.now() + 96 * 3600 * 1000).toISOString(),
        ticketTiers: [{ name: 'Limited Seat', category: 'general', price: 50, capacity: 3 }],
      },
      organizer
    );

    const tierId = ev.ticketTiers[0].id;
    const booking = await createBooking({ eventId: ev.id, tierId, quantity: 2 }, attendee);

    await assert.rejects(() => createBooking({ eventId: ev.id, tierId, quantity: 2 }, attendee));

    cancelBooking(booking.id, attendee, 'Plans changed');
    const refreshed = getEventById(ev.id);
    assert.equal(refreshed.availableTickets, 3);
  });
});
