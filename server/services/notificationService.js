import { v4 as uuidv4 } from 'uuid';
import { NOTIFICATION_TYPES } from '../config/constants.js';
import { db } from '../db/store.js';
import { ForbiddenError, NotFoundError } from '../middleware/errorHandler.js';

/**
 * Creates a persistent notification for a specific user.
 */
export function createNotification({ userId, type, title, message, eventId = null, bookingId = null }) {
  const notification = {
    id: `ntf-${uuidv4().slice(0, 8)}`,
    userId,
    type,
    title,
    message,
    eventId,
    bookingId,
    isRead: false,
    createdAt: new Date().toISOString(),
  };
  return db.insert('notifications', notification);
}

/**
 * Lists notifications for the authenticated user, newest first.
 */
export function listUserNotifications(userId, { unreadOnly = false } = {}) {
  let items = db.filter('notifications', (n) => n.userId === userId);
  if (unreadOnly) {
    items = items.filter((n) => !n.isRead);
  }
  items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const unreadCount = db.filter('notifications', (n) => n.userId === userId && !n.isRead).length;
  return { notifications: items, unreadCount };
}

export function markNotificationRead(notificationId, userId) {
  const existing = db.findById('notifications', notificationId);
  if (!existing) {
    throw new NotFoundError('Notification not found');
  }
  if (existing.userId !== userId) {
    throw new ForbiddenError('Cannot modify another user notification');
  }
  return db.updateById('notifications', notificationId, { isRead: true });
}

export function markAllNotificationsRead(userId) {
  const items = db.getCollection('notifications');
  let count = 0;
  for (let i = 0; i < items.length; i += 1) {
    if (items[i].userId === userId && !items[i].isRead) {
      items[i] = { ...items[i], isRead: true, updatedAt: new Date().toISOString() };
      count += 1;
    }
  }
  if (count > 0) {
    db.persist();
  }
  return { markedCount: count };
}

/**
 * Broadcasts an organizer announcement to all confirmed attendees of an event.
 */
export function sendOrganizerAnnouncement({ eventId, organizerId, organizerRole, title, message }) {
  const event = db.findById('events', eventId);
  if (!event) {
    throw new NotFoundError('Event not found');
  }
  if (organizerRole !== 'admin' && event.organizerId !== organizerId) {
    throw new ForbiddenError('Only the event organizer or an admin can send announcements');
  }

  const bookings = db.filter(
    'bookings',
    (b) => b.eventId === eventId && b.status !== 'cancelled' && b.status !== 'refunded'
  );
  const recipientIds = [...new Set(bookings.map((b) => b.userId))];

  const announcement = db.insert('announcements', {
    id: `ann-${uuidv4().slice(0, 8)}`,
    eventId,
    eventTitle: event.title,
    organizerId,
    title,
    message,
    recipientCount: recipientIds.length,
    createdAt: new Date().toISOString(),
  });

  for (const recipientId of recipientIds) {
    createNotification({
      userId: recipientId,
      type: NOTIFICATION_TYPES.ORGANIZER_ANNOUNCEMENT,
      title: `[${event.title}] ${title}`,
      message,
      eventId,
    });
  }

  return announcement;
}

/**
 * Sends event reminders to all confirmed attendees of an event.
 */
export function sendEventReminders({ eventId, organizerId, organizerRole }) {
  const event = db.findById('events', eventId);
  if (!event) {
    throw new NotFoundError('Event not found');
  }
  if (organizerRole !== 'admin' && event.organizerId !== organizerId) {
    throw new ForbiddenError('Only the event organizer or an admin can trigger reminders');
  }

  const bookings = db.filter(
    'bookings',
    (b) => b.eventId === eventId && b.status === 'confirmed'
  );
  const recipientIds = [...new Set(bookings.map((b) => b.userId))];
  const formattedDate = new Date(event.startDate).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  for (const recipientId of recipientIds) {
    createNotification({
      userId: recipientId,
      type: NOTIFICATION_TYPES.EVENT_REMINDER,
      title: `Reminder: ${event.title} is coming up!`,
      message: `Your event "${event.title}" starts on ${formattedDate} at ${event.venue}, ${event.location}. Keep your QR pass ready!`,
      eventId,
    });
  }

  return { sentCount: recipientIds.length, eventId };
}

export function listAnnouncements(eventId = null) {
  let items = db.getCollection('announcements');
  if (eventId) {
    items = items.filter((a) => a.eventId === eventId);
  }
  return [...items].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}
