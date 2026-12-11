import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';

const tempDbPath = path.join(os.tmpdir(), `eventify-discovery-${Date.now()}.json`);
process.env.EVENTIFY_DATA_FILE = tempDbPath;

const { seedDatabaseIfEmpty } = await import('../server/db/seed.js');
const { discoverEvents } = await import('../server/services/eventService.js');

before(async () => {
  await seedDatabaseIfEmpty();
});

after(() => {
  if (fs.existsSync(tempDbPath)) fs.unlinkSync(tempDbPath);
});

describe('Event Discovery Filtering & Sorting', () => {
  it('filters events by location', () => {
    const res = discoverEvents({ location: 'New York' });
    assert.ok(res.events.length >= 1);
    assert.ok(res.events.every((e) => e.location.includes('New York')));
  });

  it('filters events by maximum price', () => {
    const res = discoverEvents({ maxPrice: 40 });
    assert.ok(res.events.length >= 1);
    assert.ok(res.events.every((e) => e.minPrice <= 40));
  });

  it('sorts events by ascending price', () => {
    const res = discoverEvents({ sort: 'price_asc' });
    for (let i = 1; i < res.events.length; i += 1) {
      assert.ok(res.events[i].minPrice >= res.events[i - 1].minPrice);
    }
  });
});
