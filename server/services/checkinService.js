import { v4 as uuidv4 } from 'uuid';
import {
  BOOKING_STATUS,
  CHECKIN_RESULT,
  NOTIFICATION_TYPES,
} from '../config/constants.js';
import { db } from '../db/store.js';
import { ForbiddenError } from '../middleware/errorHandler.js';
import { createNotification } from './notificationService.js';
import { verifyQrPayload } from './qrService.js';

/**
 * Module 6: QR Check-in & Validation
 * Verifies cryptographic signature, booking authenticity, event match,
 * and prevents duplicate ticket entry.
 */
export function validateAndCheckIn({ qrInput, eventId = null }, staffUser) {
  const verification = verifyQrPayload(qrInput);
  const now = new Date().toISOString();

  if (!verification.valid) {
    const log = db.insert('checkins', {
      id: `chk-${uuidv4().slice(0, 8)}`,
      eventId: eventId || 'unknown',
      bookingId: null,
      ticketCode: String(qrInput || '').slice(0, 32),
      result: CHECKIN_RESULT.INVALID_SIGNATURE,
      message: verification.reason,
      scannedBy: staffUser.id,
      scannedByName: staffUser.name,
      createdAt: now,
    });
    return {
      valid: false,
      result: CHECKIN_RESULT.INVALID_SIGNATURE,
      message: verification.reason,
      checkin: log,
    };
  }

  const booking = verification.bookingId
    ? db.findById('bookings', verification.bookingId)
    : db.findOne('bookings', (b) => b.ticketCode === verification.ticketCode);

  if (!booking) {
    const log = db.insert('checkins', {
      id: `chk-${uuidv4().slice(0, 8)}`,
      eventId: eventId || 'unknown',
      bookingId: null,
      ticketCode: verification.ticketCode || 'UNKNOWN',
      result: CHECKIN_RESULT.NOT_FOUND,
      message: 'No matching booking found in Eventify registry',
      scannedBy: staffUser.id,
      scannedByName: staffUser.name,
      createdAt: now,
    });
    return {
      valid: false,
      result: CHECKIN_RESULT.NOT_FOUND,
      message: 'Ticket not found in Eventify registry',
      checkin: log,
    };
  }

  const event = db.findById('events', booking.eventId);
  if (staffUser.role !== 'admin' && event && event.organizerId !== staffUser.id) {
    throw new ForbiddenError('You can only validate tickets for your own events');
  }

  if (eventId && eventId !== 'all' && booking.eventId !== eventId) {
    const log = db.insert('checkins', {
      id: `chk-${uuidv4().slice(0, 8)}`,
      eventId,
      bookingId: booking.id,
      ticketCode: booking.ticketCode,
      attendeeName: booking.attendeeName,
      result: CHECKIN_RESULT.WRONG_EVENT,
      message: `Ticket belongs to "${booking.eventTitle}"`,
      scannedBy: staffUser.id,
      scannedByName: staffUser.name,
      createdAt: now,
    });
    return {
      valid: false,
      result: CHECKIN_RESULT.WRONG_EVENT,
      message: `Wrong event! This ticket is for "${booking.eventTitle}"`,
      booking,
      checkin: log,
    };
  }

  if (booking.status === BOOKING_STATUS.CANCELLED || booking.status === BOOKING_STATUS.REFUNDED) {
    const log = db.insert('checkins', {
      id: `chk-${uuidv4().slice(0, 8)}`,
      eventId: booking.eventId,
      bookingId: booking.id,
      ticketCode: booking.ticketCode,
      attendeeName: booking.attendeeName,
      result: CHECKIN_RESULT.CANCELLED,
      message: 'Ticket was cancelled/refunded and is no longer valid',
      scannedBy: staffUser.id,
      scannedByName: staffUser.name,
      createdAt: now,
    });
    return {
      valid: false,
      result: CHECKIN_RESULT.CANCELLED,
      message: 'Entry denied: This ticket has been cancelled or refunded',
      booking,
      checkin: log,
    };
  }

  if (booking.status === BOOKING_STATUS.CHECKED_IN) {
    const log = db.insert('checkins', {
      id: `chk-${uuidv4().slice(0, 8)}`,
      eventId: booking.eventId,
      bookingId: booking.id,
      ticketCode: booking.ticketCode,
      attendeeName: booking.attendeeName,
      result: CHECKIN_RESULT.DUPLICATE,
      message: `Duplicate scan blocked! Already checked in at ${booking.checkedInAt}`,
      scannedBy: staffUser.id,
      scannedByName: staffUser.name,
      createdAt: now,
    });
    return {
      valid: false,
      result: CHECKIN_RESULT.DUPLICATE,
      message: `Duplicate entry prevented! Ticket ${booking.ticketCode} was already checked in at ${new Date(
        booking.checkedInAt
      ).toLocaleTimeString()}`,
      booking,
      checkin: log,
    };
  }

  // Mark booking as checked in
  const updatedBooking = db.updateById('bookings', booking.id, {
    status: BOOKING_STATUS.CHECKED_IN,
    checkedInAt: now,
    checkedInBy: staffUser.id,
    updatedAt: now,
  });

  const log = db.insert('checkins', {
    id: `chk-${uuidv4().slice(0, 8)}`,
    eventId: booking.eventId,
    bookingId: booking.id,
    ticketCode: booking.ticketCode,
    attendeeName: booking.attendeeName,
    tierName: booking.tierName,
    quantity: booking.quantity,
    result: CHECKIN_RESULT.VALID,
    message: 'Entry granted — valid QR pass',
    scannedBy: staffUser.id,
    scannedByName: staffUser.name,
    createdAt: now,
  });

  createNotification({
    userId: booking.userId,
    type: NOTIFICATION_TYPES.CHECKIN_RECEIPT,
    title: `Checked In: ${booking.eventTitle}`,
    message: `Welcome to "${booking.eventTitle}"! Your ${booking.tierName} pass (${booking.ticketCode}) was validated at ${new Date(
      now
    ).toLocaleTimeString()}.`,
    eventId: booking.eventId,
    bookingId: booking.id,
  });

  return {
    valid: true,
    result: CHECKIN_RESULT.VALID,
    message: `Welcome, ${booking.attendeeName}! Valid ${booking.tierName} (${booking.quantity}x) pass.`,
    booking: updatedBooking,
    checkin: log,
  };
}

export function listCheckinLogs({ eventId, staffUser }) {
  const events = db.getCollection('events');
  const allowedEventIds =
    staffUser.role === 'admin'
      ? new Set(events.map((e) => e.id))
      : new Set(events.filter((e) => e.organizerId === staffUser.id).map((e) => e.id));

  let logs = db.filter('checkins', (c) => allowedEventIds.has(c.eventId) || c.eventId === 'unknown');
  if (eventId && eventId !== 'all') {
    logs = logs.filter((c) => c.eventId === eventId);
  }
  logs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return logs;
}
