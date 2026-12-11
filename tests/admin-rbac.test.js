import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';

const tempDbPath = path.join(os.tmpdir(), `eventify-admin-${Date.now()}.json`);
process.env.EVENTIFY_DATA_FILE = tempDbPath;

const { seedDatabaseIfEmpty } = await import('../server/db/seed.js');
const {
  adminUpdateUserRole,
  listAllUsers,
  loginUser,
  registerUser,
} = await import('../server/services/authService.js');

before(async () => {
  await seedDatabaseIfEmpty();
});

after(() => {
  if (fs.existsSync(tempDbPath)) fs.unlinkSync(tempDbPath);
});

describe('User Authentication, Roles & Admin Controls', () => {
  it('registers a new attendee and prevents self-assignment to admin', async () => {
    const res = await registerUser({
      name: 'Taylor Swift',
      email: 'taylor@example.com',
      password: 'Password123!',
      role: 'admin',
    });
    assert.equal(res.user.role, 'attendee');
    assert.ok(res.token);
  });

  it('allows admin to promote user and suspend account', async () => {
    const users = listAllUsers();
    const target = users.find((u) => u.email === 'taylor@example.com');
    assert.ok(target);

    const promoted = adminUpdateUserRole(target.id, { role: 'organizer' });
    assert.equal(promoted.role, 'organizer');

    adminUpdateUserRole(target.id, { isActive: false });
    await assert.rejects(() =>
      loginUser({ email: 'taylor@example.com', password: 'Password123!' })
    );
  });
});
