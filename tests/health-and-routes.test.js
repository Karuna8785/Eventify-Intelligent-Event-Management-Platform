import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';

const tempDbPath = path.join(os.tmpdir(), `eventify-routes-${Date.now()}.json`);
process.env.EVENTIFY_DATA_FILE = tempDbPath;

const { createApp } = await import('../server/index.js');
const { seedDatabaseIfEmpty } = await import('../server/db/seed.js');

let server;
let baseUrl;

before(async () => {
  await seedDatabaseIfEmpty();
  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      baseUrl = `http://127.0.0.1:${server.address().port}/api`;
      resolve();
    });
  });
});

after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  if (fs.existsSync(tempDbPath)) fs.unlinkSync(tempDbPath);
});

describe('API Route Guards & Error Handling', () => {
  it('returns 404 JSON for unknown API routes', async () => {
    const res = await fetch(`${baseUrl}/non-existent-endpoint`);
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'ROUTE_NOT_FOUND');
  });

  it('rejects unauthenticated access to protected endpoints', async () => {
    const res = await fetch(`${baseUrl}/bookings/my`);
    assert.equal(res.status, 401);
    const body = await res.json();
    assert.equal(body.success, false);
  });

  it('rejects attendee access to organizer analytics', async () => {
    const loginRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'attendee@eventify.io', password: 'Eventify@2026' }),
    });
    const { data } = await loginRes.json();

    const analyticsRes = await fetch(`${baseUrl}/analytics/dashboard`, {
      headers: { Authorization: `Bearer ${data.token}` },
    });
    assert.equal(analyticsRes.status, 403);
  });
});
