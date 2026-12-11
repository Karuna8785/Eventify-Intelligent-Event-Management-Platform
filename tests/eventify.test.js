import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';

const tempDbPath = path.join(os.tmpdir(), `eventify-test-${Date.now()}.json`);
process.env.EVENTIFY_DATA_FILE = tempDbPath;

const { createApp } = await import('../server/index.js');
const { seedDatabaseIfEmpty } = await import('../server/db/seed.js');

let server;
let baseUrl;

async function api(route, { method = 'GET', body = null, token = null } = {}) {
  const res = await fetch(`${baseUrl}${route}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    // non-JSON response (CSV/HTML)
  }
  return { status: res.status, json, text };
}

before(async () => {
  await seedDatabaseIfEmpty();
  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}/api`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  if (fs.existsSync(tempDbPath)) {
    fs.unlinkSync(tempDbPath);
  }
});

describe('Eventify Full-Stack API Verification', () => {
  let attendeeToken;
  let organizerToken;
  let adminToken;
  let createdEventId;
  let createdBooking;

  it('checks health endpoint', async () => {
    const res = await api('/health');
    assert.equal(res.status, 200);
    assert.equal(res.json.success, true);
  });

  it('authenticates seeded attendee, organizer, and admin accounts', async () => {
    const att = await api('/auth/login', {
      method: 'POST',
      body: { email: 'attendee@eventify.io', password: 'Eventify@2026' },
    });
    assert.equal(att.status, 200);
    attendeeToken = att.json.data.token;

    const org = await api('/auth/login', {
      method: 'POST',
      body: { email: 'organizer@eventify.io', password: 'Eventify@2026' },
    });
    assert.equal(org.status, 200);
    organizerToken = org.json.data.token;

    const adm = await api('/auth/login', {
      method: 'POST',
      body: { email: 'admin@eventify.io', password: 'Eventify@2026' },
    });
    assert.equal(adm.status, 200);
    adminToken = adm.json.data.token;
  });

  it('discovers and filters published events', async () => {
    const res = await api('/events?category=Technology');
    assert.equal(res.status, 200);
    assert.ok(res.json.data.events.length >= 1);
  });

  it('creates a new event as organizer', async () => {
    const start = new Date(Date.now() + 72 * 3600 * 1000).toISOString();
    const res = await api('/events', {
      method: 'POST',
      token: organizerToken,
      body: {
        title: 'Test Automation Summit',
        description: 'Testing event creation, QR ticketing, and check-in validation.',
        category: 'Technology',
        venue: 'Test Hall',
        location: 'San Jose, CA',
        startDate: start,
        ticketTiers: [
          { name: 'General', category: 'general', price: 40, capacity: 50 },
          { name: 'Premium', category: 'premium', price: 100, capacity: 20 },
        ],
      },
    });
    assert.equal(res.status, 201);
    createdEventId = res.json.data.event.id;
    assert.ok(createdEventId);
  });

  it('books a ticket and generates a valid QR pass', async () => {
    const ev = await api(`/events/${createdEventId}`);
    const tierId = ev.json.data.event.ticketTiers[0].id;
    const res = await api('/bookings', {
      method: 'POST',
      token: attendeeToken,
      body: { eventId: createdEventId, tierId, quantity: 2 },
    });
    assert.equal(res.status, 201);
    createdBooking = res.json.data.booking;
    assert.ok(createdBooking.qrPayload);
    assert.ok(createdBooking.qrDataUrl.startsWith('data:image/png'));
  });

  it('validates QR check-in once and blocks duplicate entry', async () => {
    const first = await api('/checkin/validate', {
      method: 'POST',
      token: organizerToken,
      body: { qrInput: createdBooking.qrPayload, eventId: createdEventId },
    });
    assert.equal(first.status, 200);
    assert.equal(first.json.data.valid, true);
    assert.equal(first.json.data.result, 'valid');

    const second = await api('/checkin/validate', {
      method: 'POST',
      token: organizerToken,
      body: { qrInput: createdBooking.qrPayload, eventId: createdEventId },
    });
    assert.equal(second.status, 200);
    assert.equal(second.json.data.valid, false);
    assert.equal(second.json.data.result, 'duplicate');
  });

  it('returns organizer analytics and CSV export', async () => {
    const dash = await api('/analytics/dashboard', { token: organizerToken });
    assert.equal(dash.status, 200);
    assert.ok(dash.json.data.summary.totalRevenue > 0);

    const csv = await api('/analytics/export/csv', { token: organizerToken });
    assert.equal(csv.status, 200);
    assert.ok(csv.text.includes('Event Title,Category'));
  });

  it('allows admin to list platform users', async () => {
    const res = await api('/admin/users', { token: adminToken });
    assert.equal(res.status, 200);
    assert.ok(res.json.data.users.length >= 5);
  });
});
