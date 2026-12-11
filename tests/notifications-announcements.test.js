import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';

const tempDbPath = path.join(os.tmpdir(), `eventify-notif-${Date.now()}.json`);
process.env.EVENTIFY_DATA_FILE = tempDbPath;

const { seedDatabaseIfEmpty } = await import('../server/db/seed.js');
const {
  listUserNotifications,
  markAllNotificationsRead,
  sendEventReminders,
  sendOrganizerAnnouncement,
} = await import('../server/services/notificationService.js');

before(async () => {
  await seedDatabaseIfEmpty();
});

after(() => {
  if (fs.existsSync(tempDbPath)) fs.unlinkSync(tempDbPath);
});

describe('Notifications & Organizer Announcements', () => {
  it('broadcasts organizer announcement to confirmed event attendees', () => {
    const ann = sendOrganizerAnnouncement({
      eventId: 'evt-summit-2026',
      organizerId: 'usr-org-1',
      organizerRole: 'organizer',
      title: 'Hall B Doors Open Early',
      message: 'Check-in starts at 8:30 AM sharp.',
    });
    assert.ok(ann.recipientCount >= 1);

    const inbox = listUserNotifications('usr-att-1');
    assert.ok(inbox.notifications.some((n) => n.title.includes('Hall B Doors Open Early')));
  });

  it('sends event reminders and marks notifications as read', () => {
    const reminder = sendEventReminders({
      eventId: 'evt-summit-2026',
      organizerId: 'usr-org-1',
      organizerRole: 'organizer',
    });
    assert.ok(reminder.sentCount >= 1);

    markAllNotificationsRead('usr-att-1');
    const afterRead = listUserNotifications('usr-att-1', { unreadOnly: true });
    assert.equal(afterRead.unreadCount, 0);
  });
});
