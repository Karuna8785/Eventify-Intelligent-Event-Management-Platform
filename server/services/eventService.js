import { v4 as uuidv4 } from 'uuid';
import { EVENT_CATEGORIES, EVENT_STATUS, NOTIFICATION_TYPES } from '../config/constants.js';
import { db } from '../db/store.js';
import { BadRequestError, ForbiddenError, NotFoundError } from '../middleware/errorHandler.js';
import { createNotification } from './notificationService.js';

function normalizeTicketTiers(tiers = [], totalCapacity = 100) {
  if (!Array.isArray(tiers) || tiers.length === 0) {
    return [
      {
        id: 'tier-general',
        name: 'General Admission',
        category: 'general',
        price: 25,
        capacity: Math.floor(totalCapacity * 0.7),
        sold: 0,
        description: 'Standard event entry with access to all main sessions.',
      },
      {
        id: 'tier-premium',
        name: 'Premium Pass',
        category: 'premium',
        price: 75,
        capacity: Math.ceil(totalCapacity * 0.3),
        sold: 0,
        description: 'Priority seating, VIP lounge access, and exclusive speaker Q&A.',
      },
    ];
  }

  return tiers.map((t, index) => {
    const cap = Math.max(1, Number(t.capacity) || 50);
    return {
      id: t.id || `tier-${index + 1}-${uuidv4().slice(0, 4)}`,
      name: String(t.name || `Tier ${index + 1}`).trim(),
      category: t.category || (index === 0 ? 'general' : 'premium'),
      price: Math.max(0, Number(t.price) || 0),
      capacity: cap,
      sold: Math.max(0, Number(t.sold) || 0),
      description: String(t.description || '').trim(),
    };
  });
}

function enrichEventWithAvailability(event) {
  const tiers = (event.ticketTiers || []).map((tier) => ({
    ...tier,
    available: Math.max(0, tier.capacity - (tier.sold || 0)),
  }));
  const totalCapacity = tiers.reduce((sum, t) => sum + t.capacity, 0);
  const totalSold = tiers.reduce((sum, t) => sum + (t.sold || 0), 0);
  const minPrice = tiers.length > 0 ? Math.min(...tiers.map((t) => t.price)) : 0;
  const maxPrice = tiers.length > 0 ? Math.max(...tiers.map((t) => t.price)) : 0;

  return {
    ...event,
    ticketTiers: tiers,
    totalCapacity,
    totalSold,
    availableTickets: Math.max(0, totalCapacity - totalSold),
    minPrice,
    maxPrice,
  };
}

/**
 * Module 2: Event Discovery — search, filter by location, category, date, and price.
 */
export function discoverEvents(query = {}, includeDraftsForUser = null) {
  let events = db.getCollection('events').map(enrichEventWithAvailability);

  // Filter visibility
  events = events.filter((ev) => {
    if (ev.status === EVENT_STATUS.PUBLISHED) return true;
    if (includeDraftsForUser) {
      if (includeDraftsForUser.role === 'admin') return true;
      if (ev.organizerId === includeDraftsForUser.id) return true;
    }
    return false;
  });

  const {
    q,
    category,
    location,
    dateFrom,
    dateTo,
    minPrice,
    maxPrice,
    status,
    organizerId,
    featured,
    sort = 'date_asc',
    page = 1,
    limit = 12,
  } = query;

  if (q && q.trim()) {
    const term = q.trim().toLowerCase();
    events = events.filter(
      (ev) =>
        ev.title.toLowerCase().includes(term) ||
        ev.description.toLowerCase().includes(term) ||
        ev.venue.toLowerCase().includes(term) ||
        ev.location.toLowerCase().includes(term) ||
        ev.category.toLowerCase().includes(term) ||
        (ev.tags || []).some((tag) => tag.toLowerCase().includes(term))
    );
  }

  if (category && category !== 'all') {
    events = events.filter((ev) => ev.category.toLowerCase() === category.toLowerCase());
  }

  if (location && location.trim()) {
    const loc = location.trim().toLowerCase();
    events = events.filter(
      (ev) => ev.location.toLowerCase().includes(loc) || ev.venue.toLowerCase().includes(loc)
    );
  }

  if (dateFrom) {
    const fromTime = new Date(dateFrom).getTime();
    if (!Number.isNaN(fromTime)) {
      events = events.filter((ev) => new Date(ev.startDate).getTime() >= fromTime);
    }
  }

  if (dateTo) {
    const toTime = new Date(dateTo).getTime();
    if (!Number.isNaN(toTime)) {
      events = events.filter((ev) => new Date(ev.startDate).getTime() <= toTime);
    }
  }

  if (minPrice !== undefined && minPrice !== '') {
    const min = Number(minPrice);
    if (Number.isFinite(min)) {
      events = events.filter((ev) => ev.maxPrice >= min);
    }
  }

  if (maxPrice !== undefined && maxPrice !== '') {
    const max = Number(maxPrice);
    if (Number.isFinite(max)) {
      events = events.filter((ev) => ev.minPrice <= max);
    }
  }

  if (status && status !== 'all') {
    events = events.filter((ev) => ev.status === status);
  }

  if (organizerId) {
    events = events.filter((ev) => ev.organizerId === organizerId);
  }

  if (featured === 'true' || featured === true) {
    events = events.filter((ev) => ev.isFeatured);
  }

  // Sorting
  events.sort((a, b) => {
    switch (sort) {
      case 'price_asc':
        return a.minPrice - b.minPrice;
      case 'price_desc':
        return b.minPrice - a.minPrice;
      case 'popular':
        return b.totalSold - a.totalSold;
      case 'date_desc':
        return new Date(b.startDate) - new Date(a.startDate);
      case 'date_asc':
      default:
        return new Date(a.startDate) - new Date(b.startDate);
    }
  });

  const pageNum = Math.max(1, Number.parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, Number.parseInt(limit, 10) || 12));
  const total = events.length;
  const totalPages = Math.max(1, Math.ceil(total / limitNum));
  const start = (pageNum - 1) * limitNum;
  const items = events.slice(start, start + limitNum);

  return {
    events: items,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages,
    },
    categories: EVENT_CATEGORIES,
  };
}

export function getEventById(eventId) {
  const event = db.findById('events', eventId);
  if (!event) {
    throw new NotFoundError('Event not found');
  }
  return enrichEventWithAvailability(event);
}

/**
 * Module 3: Event Creation & Management
 */
export function createEvent(payload, organizer) {
  const {
    title,
    description,
    category,
    venue,
    location,
    startDate,
    endDate,
    imageUrl,
    capacity = 100,
    ticketTiers,
    schedule = [],
    tags = [],
    status = EVENT_STATUS.PUBLISHED,
    isFeatured = false,
  } = payload;

  if (new Date(startDate).toString() === 'Invalid Date') {
    throw new BadRequestError('Invalid event start date');
  }

  const normalizedTiers = normalizeTicketTiers(ticketTiers, Number(capacity) || 100);
  const now = new Date().toISOString();

  const event = db.insert('events', {
    id: `evt-${uuidv4().slice(0, 8)}`,
    title: title.trim(),
    description: description.trim(),
    category: category || EVENT_CATEGORIES[0],
    venue: venue.trim(),
    location: location.trim(),
    startDate: new Date(startDate).toISOString(),
    endDate: endDate ? new Date(endDate).toISOString() : new Date(new Date(startDate).getTime() + 3 * 3600 * 1000).toISOString(),
    imageUrl:
      imageUrl?.trim() ||
      'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
    ticketTiers: normalizedTiers,
    schedule: Array.isArray(schedule) ? schedule : [],
    tags: Array.isArray(tags) ? tags : [],
    organizerId: organizer.id,
    organizerName: organizer.name,
    status: Object.values(EVENT_STATUS).includes(status) ? status : EVENT_STATUS.PUBLISHED,
    isFeatured: Boolean(isFeatured),
    createdAt: now,
    updatedAt: now,
  });

  return enrichEventWithAvailability(event);
}

export function updateEvent(eventId, updates, actor) {
  const existing = db.findById('events', eventId);
  if (!existing) {
    throw new NotFoundError('Event not found');
  }
  if (actor.role !== 'admin' && existing.organizerId !== actor.id) {
    throw new ForbiddenError('Only the event organizer or an admin can edit this event');
  }

  const nextTiers = updates.ticketTiers
    ? updates.ticketTiers.map((t, idx) => {
        const prev = existing.ticketTiers.find((p) => p.id === t.id) || {};
        const sold = prev.sold || 0;
        const capacity = Math.max(sold, Number(t.capacity) || prev.capacity || 50);
        return {
          id: t.id || prev.id || `tier-${idx + 1}-${uuidv4().slice(0, 4)}`,
          name: String(t.name || prev.name || `Tier ${idx + 1}`).trim(),
          category: t.category || prev.category || 'general',
          price: Math.max(0, Number(t.price ?? prev.price ?? 0)),
          capacity,
          sold,
          description: String(t.description ?? prev.description ?? '').trim(),
        };
      })
    : existing.ticketTiers;

  const updated = db.updateById('events', eventId, (cur) => ({
    ...cur,
    title: updates.title !== undefined ? updates.title.trim() : cur.title,
    description: updates.description !== undefined ? updates.description.trim() : cur.description,
    category: updates.category || cur.category,
    venue: updates.venue !== undefined ? updates.venue.trim() : cur.venue,
    location: updates.location !== undefined ? updates.location.trim() : cur.location,
    startDate: updates.startDate ? new Date(updates.startDate).toISOString() : cur.startDate,
    endDate: updates.endDate ? new Date(updates.endDate).toISOString() : cur.endDate,
    imageUrl: updates.imageUrl !== undefined ? updates.imageUrl.trim() : cur.imageUrl,
    schedule: Array.isArray(updates.schedule) ? updates.schedule : cur.schedule,
    tags: Array.isArray(updates.tags) ? updates.tags : cur.tags,
    status: updates.status && Object.values(EVENT_STATUS).includes(updates.status) ? updates.status : cur.status,
    isFeatured: updates.isFeatured !== undefined ? Boolean(updates.isFeatured) : cur.isFeatured,
    ticketTiers: nextTiers,
    updatedAt: new Date().toISOString(),
  }));

  return enrichEventWithAvailability(updated);
}

export function cancelEvent(eventId, actor, reason = 'Cancelled by organizer') {
  const existing = db.findById('events', eventId);
  if (!existing) {
    throw new NotFoundError('Event not found');
  }
  if (actor.role !== 'admin' && existing.organizerId !== actor.id) {
    throw new ForbiddenError('Only the event organizer or an admin can cancel this event');
  }

  const updated = db.updateById('events', eventId, {
    status: EVENT_STATUS.CANCELLED,
    cancellationReason: reason,
    updatedAt: new Date().toISOString(),
  });

  // Notify all confirmed attendees of the cancellation
  const affectedBookings = db.filter(
    'bookings',
    (b) => b.eventId === eventId && b.status === 'confirmed'
  );
  for (const booking of affectedBookings) {
    db.updateById('bookings', booking.id, {
      status: 'refunded',
      refundAmount: booking.totalAmount,
      cancellationReason: reason,
    });
    createNotification({
      userId: booking.userId,
      type: NOTIFICATION_TYPES.CANCELLATION_ALERT,
      title: `Event Cancelled: ${existing.title}`,
      message: `Unfortunately "${existing.title}" has been cancelled (${reason}). A full refund of $${Number(
        booking.totalAmount
      ).toFixed(2)} has been initiated for booking ${booking.ticketCode}.`,
      eventId,
      bookingId: booking.id,
    });
  }

  return enrichEventWithAvailability(updated);
}

export function deleteEvent(eventId, actor) {
  const existing = db.findById('events', eventId);
  if (!existing) {
    throw new NotFoundError('Event not found');
  }
  if (actor.role !== 'admin' && existing.organizerId !== actor.id) {
    throw new ForbiddenError('Only the event organizer or an admin can delete this event');
  }
  db.deleteById('events', eventId);
  return { deleted: true, id: eventId };
}
