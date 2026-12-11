import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';

const tempDbPath = path.join(os.tmpdir(), `eventify-analytics-${Date.now()}.json`);
process.env.EVENTIFY_DATA_FILE = tempDbPath;

const { seedDatabaseIfEmpty } = await import('../server/db/seed.js');
const { generateAnalyticsCsv, getOrganizerAnalytics } = await import(
  '../server/services/analyticsService.js'
);

before(async () => {
  await seedDatabaseIfEmpty();
});

after(() => {
  if (fs.existsSync(tempDbPath)) fs.unlinkSync(tempDbPath);
});

describe('Organizer Analytics & Export Reports', () => {
  it('computes accurate summary KPIs and tier breakdowns for organizer', () => {
    const analytics = getOrganizerAnalytics({ id: 'usr-org-1', role: 'organizer' });
    assert.ok(analytics.summary.totalEvents >= 4);
    assert.ok(analytics.summary.totalRevenue > 0);
    assert.ok(Array.isArray(analytics.revenueByTier));
    assert.ok(analytics.eventComparisons.length >= 4);
  });

  it('generates valid CSV report with all required columns', () => {
    const csv = generateAnalyticsCsv({ id: 'usr-org-1', role: 'organizer' });
    const lines = csv.split('\n');
    assert.ok(lines.length >= 5);
    assert.ok(lines[0].includes('Event ID,Event Title,Category'));
    assert.ok(lines[0].includes('Revenue ($)'));
  });
});
