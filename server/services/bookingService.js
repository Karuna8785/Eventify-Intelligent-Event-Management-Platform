import { v4 as uuidv4 } from 'uuid';
import {
  BOOKING_STATUS,
  CANCELLATION_RULES,
  EVENT_STATUS,
  NOTIFICATION_TYPES,
} from '../config/constants.js';
import { db } from '../db/store.js';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../middleware/errorHandler.js';
import { createNotification } from './notificationService.js';
import { buildQrPayload, generateQrAssets } from './qrService.js';

function generateTicketCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `EVT-${suffix}`;
}

/**
 * Module 4 & 5: Creates a ticket booking, updates tier availability,
 * generates a unique HMAC-signed QR code, and sends a confirmation notification.
 */
export async function createBooking({ eventId, tierId, quantity = 1, attendeeNotes = '' }, user) {
  const qty = Number.parseInt(quantity, 10);
  if (!Number.isFinite(qty) || qty < 1 || qty > 10) {
    throw new BadRequestError('Ticket quantity must be between 1 and 10 per booking');
  }

  const event = db.findById('events', eventId);
  if (!event) {
    throw new NotFoundError('Event not found');
  }
  if (event.status !== EVENT_STATUS.PUBLISHED) {
    throw new BadRequestError(`Cannot book tickets for an event with status '${event.status}'`);
  }

  const tierIndex = (event.ticketTiers || []).findIndex((t) => t.id === tierId);
  if (tierIndex === -1) {
    throw new NotFoundError('Selected ticket category was not found');
  }

  const tier = event.ticketTiers[tierIndex];
  const available = tier.capacity - (tier.sold || 0);
  if (available < qty) {
    throw new ConflictError(`Only ${available} ticket(s) remaining in '${tier.name}'`);
  }

  // Update tier sold count atomically
  const updatedTiers = event.ticketTiers.map((t, idx) =>
    idx === tierIndex ? { ...t, sold: (t.sold || 0) + qty } : t
  );
  db.updateById('events', eventId, { ticketTiers: updatedTiers });

  const now = new Date().toISOString();
  const bookingId = `bkg-${uuidv4().slice(0, 8)}`;
  const ticketCode = generateTicketCode();
  const unitPrice = Number(tier.price);
  const totalAmount = Number((unitPrice * qty).toFixed(2));

  const draftBooking = {
    id: bookingId,
    ticketCode,
    eventId: event.id,
    eventTitle: event.title,
    eventStartDate: event.startDate,
    eventVenue: `${event.venue}, ${event.location}`,
    userId: user.id,
    attendeeName: user.name,
    attendeeEmail: user.email,
    tierId: tier.id,
    tierName: tier.name,
    ticketCategory: tier.category,
    quantity: qty,
    unitPrice,
    totalAmount,
    attendeeNotes: String(attendeeNotes || '').trim(),
    status: BOOKING_STATUS.CONFIRMED,
    checkedInAt: null,
    checkedInBy: null,
    qrPayload: '',
    qrDataUrl: '',
    createdAt: now,
    updatedAt: now,
  };

  draftBooking.qrPayload = buildQrPayload(draftBooking);
  const { dataUrl } = await generateQrAssets(draftBooking.qrPayload);
  draftBooking.qrDataUrl = dataUrl;

  const savedBooking = db.insert('bookings', draftBooking);

  createNotification({
    userId: user.id,
    type: NOTIFICATION_TYPES.BOOKING_CONFIRMATION,
    title: `Booking Confirmed: ${event.title}`,
    message: `Your ${qty}x ${tier.name} ticket(s) (${ticketCode}) for "${event.title}" are confirmed. Your QR pass is ready in My Tickets.`,
    eventId: event.id,
    bookingId: savedBooking.id,
  });

  return savedBooking;
}

/**
 * Evaluates Eventify's time-based cancellation & refund policy.
 */
export function calculateRefundPolicy(event, booking) {
  const nowMs = Date.now();
  const startMs = new Date(event.startDate).getTime();
  const hoursUntilEvent = (startMs - nowMs) / (1000 * 60 * 60);

  if (hoursUntilEvent >= CANCELLATION_RULES.FULL_REFUND_HOURS_BEFORE) {
    return {
      eligible: true,
      refundPercent: 100,
      refundAmount: Number(booking.totalAmount),
      policyTier: 'Full refund (48h+ before event)',
    };
  }
  if (hoursUntilEvent >= CANCELLATION_RULES.PARTIAL_REFUND_HOURS_BEFORE) {
    const pct = CANCELLATION_RULES.PARTIAL_REFUND_PERCENTAGE;
    return {
      eligible: true,
      refundPercent: pct,
      refundAmount: Number(((booking.totalAmount * pct) / 100).toFixed(2)),
      policyTier: `Partial ${pct}% refund (24h–48h before event)`,
    };
  }
  return {
    eligible: true,
    refundPercent: 0,
    refundAmount: 0,
    policyTier: 'No refund (under 24h before event)',
  };
}

export function cancelBooking(bookingId, actor, reason = 'Cancelled by attendee') {
  const booking = db.findById('bookings', bookingId);
  if (!booking) {
    throw new NotFoundError('Booking not found');
  }
  if (actor.role !== 'admin' && booking.userId !== actor.id) {
    throw new ForbiddenError('You can only cancel your own bookings');
  }
  if (booking.status === BOOKING_STATUS.CHECKED_IN) {
    throw new BadRequestError('Cannot cancel a ticket that has already been checked in');
  }
  if (booking.status === BOOKING_STATUS.CANCELLED || booking.status === BOOKING_STATUS.REFUNDED) {
    throw new BadRequestError('Booking is already cancelled');
  }

  const event = db.findById('events', booking.eventId);
  const refundInfo = event
    ? calculateRefundPolicy(event, booking)
    : { refundPercent: 100, refundAmount: booking.totalAmount, policyTier: 'Full refund' };

  // Release ticket capacity back to the event tier
  if (event) {
    const updatedTiers = (event.ticketTiers || []).map((t) =>
      t.id === booking.tierId
        ? { ...t, sold: Math.max(0, (t.sold || 0) - booking.quantity) }
        : t
    );
    db.updateById('events', event.id, { ticketTiers: updatedTiers });
  }

  const updated = db.updateById('bookings', bookingId, {
    status: refundInfo.refundAmount > 0 ? BOOKING_STATUS.REFUNDED : BOOKING_STATUS.CANCELLED,
    refundAmount: refundInfo.refundAmount,
    refundPercent: refundInfo.refundPercent,
    cancellationPolicyApplied: refundInfo.policyTier,
    cancellationReason: reason,
    cancelledAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  createNotification({
    userId: booking.userId,
    type: NOTIFICATION_TYPES.CANCELLATION_ALERT,
    title: `Booking Cancelled: ${booking.ticketCode}`,
    message: `Your booking for "${booking.eventTitle}" was cancelled (${refundInfo.policyTier}). Refund amount: $${refundInfo.refundAmount.toFixed(2)}.`,
    eventId: booking.eventId,
    bookingId: booking.id,
  });

  return updated;
}

export function getUserBookings(userId) {
  const bookings = db.filter('bookings', (b) => b.userId === userId);
  return bookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function getBookingById(bookingId, actor) {
  const booking = db.findById('bookings', bookingId);
  if (!booking) {
    throw new NotFoundError('Booking not found');
  }
  if (actor.role === 'attendee' && booking.userId !== actor.id) {
    throw new ForbiddenError('Access denied to this booking');
  }
  if (actor.role === 'organizer') {
    const event = db.findById('events', booking.eventId);
    if (booking.userId !== actor.id && event?.organizerId !== actor.id) {
      throw new ForbiddenError('Access denied to this booking');
    }
  }
  return booking;
}

/**
 * Module 8: Attendee Management — list attendees for an organizer's event or all events.
 */
export function listAttendees({ eventId, organizerId, actorRole, status, search }) {
  const events = db.getCollection('events');
  const allowedEventIds =
    actorRole === 'admin'
      ? new Set(events.map((e) => e.id))
      : new Set(events.filter((e) => e.organizerId === organizerId).map((e) => e.id));

  let bookings = db.filter('bookings', (b) => allowedEventIds.has(b.eventId));

  if (eventId && eventId !== 'all') {
    bookings = bookings.filter((b) => b.eventId === eventId);
  }
  if (status && status !== 'all') {
    bookings = bookings.filter((b) => b.status === status);
  }
  if (search && search.trim()) {
    const term = search.trim().toLowerCase();
    bookings = bookings.filter(
      (b) =>
        b.attendeeName.toLowerCase().includes(term) ||
        b.attendeeEmail.toLowerCase().includes(term) ||
        b.ticketCode.toLowerCase().includes(term) ||
        b.eventTitle.toLowerCase().includes(term)
    );
  }

  bookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return bookings;
}
