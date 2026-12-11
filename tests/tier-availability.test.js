import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';

const tempDbPath = path.join(os.tmpdir(), `eventify-tiers-${Date.now()}.json`);
process.env.EVENTIFY_DATA_FILE = tempDbPath;

const { seedDatabaseIfEmpty } = await import('../server/db/seed.js');
const { createEvent, getEventById } = await import('../server/services/eventService.js');
const { createBooking } = await import('../server/services/bookingService.js');

before(async () => {
  await seedDatabaseIfEmpty();
});

after(() => {
  if (fs.existsSync(tempDbPath)) fs.unlinkSync(tempDbPath);
});

describe('Ticket Tier Availability & Pricing', () => {
  const organizer = { id: 'usr-org-1', name: 'Marcus Sterling', role: 'organizer' };
  const attendee = { id: 'usr-att-1', name: 'Karuna Sharma', email: 'attendee@eventify.io', role: 'attendee' };

  it('tracks General and Premium tier availability independently', async () => {
    const ev = createEvent(
      {
        title: 'Tiered Pricing Gala',
        description: 'Testing independent General and Premium ticket tier tracking.',
        category: 'Business & Networking',
        venue: 'Violet Ballroom',
        location: 'Boston, MA',
        startDate: new Date(Date.now() + 90 * 3600 * 1000).toISOString(),
        ticketTiers: [
          { name: 'General', category: 'general', price: 30, capacity: 10 },
          { name: 'Premium', category: 'premium', price: 90, capacity: 5 },
        ],
      },
      organizer
    );

    const genTier = ev.ticketTiers.find((t) => t.category === 'general');
    const premTier = ev.ticketTiers.find((t) => t.category === 'premium');

    await createBooking({ eventId: ev.id, tierId: premTier.id, quantity: 2 }, attendee);
    const updated = getEventById(ev.id);

    const updatedGen = updated.ticketTiers.find((t) => t.id === genTier.id);
    const updatedPrem = updated.ticketTiers.find((t) => t.id === premTier.id);

    assert.equal(updatedGen.available, 10);
    assert.equal(updatedPrem.available, 3);
    assert.equal(updated.minPrice, 30);
    assert.equal(updated.maxPrice, 90);
  });
});
