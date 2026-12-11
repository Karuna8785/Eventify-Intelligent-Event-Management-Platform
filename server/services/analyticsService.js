import { BOOKING_STATUS } from '../config/constants.js';
import { db } from '../db/store.js';

/**
 * Module 7 & 10: Organizer Dashboard KPIs, Revenue Reports,
 * Attendance Percentages, Event Comparisons & CSV/JSON Exports.
 */
export function getOrganizerAnalytics(actor) {
  const allEvents = db.getCollection('events');
  const events =
    actor.role === 'admin'
      ? allEvents
      : allEvents.filter((e) => e.organizerId === actor.id);

  const eventIds = new Set(events.map((e) => e.id));
  const bookings = db.filter('bookings', (b) => eventIds.has(b.eventId));
  const checkins = db.filter('checkins', (c) => eventIds.has(c.eventId));

  const activeBookings = bookings.filter(
    (b) => b.status === BOOKING_STATUS.CONFIRMED || b.status === BOOKING_STATUS.CHECKED_IN
  );
  const checkedInBookings = bookings.filter((b) => b.status === BOOKING_STATUS.CHECKED_IN);
  const cancelledBookings = bookings.filter(
    (b) => b.status === BOOKING_STATUS.CANCELLED || b.status === BOOKING_STATUS.REFUNDED
  );

  const totalRevenue = activeBookings.reduce((sum, b) => sum + Number(b.totalAmount || 0), 0);
  const totalTicketsSold = activeBookings.reduce((sum, b) => sum + Number(b.quantity || 0), 0);
  const totalCheckedInTickets = checkedInBookings.reduce(
    (sum, b) => sum + Number(b.quantity || 0),
    0
  );
  const totalCapacity = events.reduce(
    (sum, e) => sum + (e.ticketTiers || []).reduce((s, t) => s + Number(t.capacity || 0), 0),
    0
  );

  const attendanceRate =
    totalTicketsSold > 0 ? Number(((totalCheckedInTickets / totalTicketsSold) * 100).toFixed(1)) : 0;
  const sellThroughRate =
    totalCapacity > 0 ? Number(((totalTicketsSold / totalCapacity) * 100).toFixed(1)) : 0;

  // Per-event comparison breakdown
  const eventComparisons = events.map((ev) => {
    const evBookings = activeBookings.filter((b) => b.eventId === ev.id);
    const evCheckedIn = checkedInBookings.filter((b) => b.eventId === ev.id);
    const capacity = (ev.ticketTiers || []).reduce((s, t) => s + Number(t.capacity || 0), 0);
    const ticketsSold = evBookings.reduce((s, b) => s + Number(b.quantity || 0), 0);
    const checkedInCount = evCheckedIn.reduce((s, b) => s + Number(b.quantity || 0), 0);
    const revenue = evBookings.reduce((s, b) => s + Number(b.totalAmount || 0), 0);

    return {
      eventId: ev.id,
      title: ev.title,
      category: ev.category,
      startDate: ev.startDate,
      status: ev.status,
      capacity,
      ticketsSold,
      availableTickets: Math.max(0, capacity - ticketsSold),
      checkedInCount,
      revenue: Number(revenue.toFixed(2)),
      attendancePercent: ticketsSold > 0 ? Number(((checkedInCount / ticketsSold) * 100).toFixed(1)) : 0,
      sellThroughPercent: capacity > 0 ? Number(((ticketsSold / capacity) * 100).toFixed(1)) : 0,
    };
  });

  // Revenue by ticket category
  const tierMap = new Map();
  for (const b of activeBookings) {
    const key = b.ticketCategory || 'general';
    const current = tierMap.get(key) || { category: key, tickets: 0, revenue: 0 };
    current.tickets += Number(b.quantity || 0);
    current.revenue = Number((current.revenue + Number(b.totalAmount || 0)).toFixed(2));
    tierMap.set(key, current);
  }

  // Monthly revenue trend (sorted chronologically)
  const monthMap = new Map();
  for (const b of activeBookings) {
    const d = new Date(b.createdAt);
    const monthKey = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
    const current = monthMap.get(monthKey) || { month: monthKey, bookings: 0, revenue: 0 };
    current.bookings += 1;
    current.revenue = Number((current.revenue + Number(b.totalAmount || 0)).toFixed(2));
    monthMap.set(monthKey, current);
  }
  const revenueTrend = [...monthMap.values()].sort((a, b) => a.month.localeCompare(b.month));

  return {
    summary: {
      totalEvents: events.length,
      publishedEvents: events.filter((e) => e.status === 'published').length,
      totalBookings: activeBookings.length,
      cancelledBookings: cancelledBookings.length,
      totalTicketsSold,
      totalCapacity,
      availableTickets: Math.max(0, totalCapacity - totalTicketsSold),
      totalCheckedInTickets,
      totalRevenue: Number(totalRevenue.toFixed(2)),
      attendanceRate,
      sellThroughRate,
      duplicateScansBlocked: checkins.filter((c) => c.result === 'duplicate').length,
    },
    eventComparisons,
    revenueByTier: [...tierMap.values()],
    revenueTrend,
  };
}

/**
 * Generates a CSV string for event comparison & revenue reports.
 */
export function generateAnalyticsCsv(actor) {
  const analytics = getOrganizerAnalytics(actor);
  const headers = [
    'Event ID',
    'Event Title',
    'Category',
    'Start Date',
    'Status',
    'Capacity',
    'Tickets Sold',
    'Available',
    'Checked In',
    'Attendance %',
    'Sell-Through %',
    'Revenue ($)',
  ];

  const escapeCsv = (val) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = analytics.eventComparisons.map((ev) =>
    [
      ev.eventId,
      ev.title,
      ev.category,
      ev.startDate,
      ev.status,
      ev.capacity,
      ev.ticketsSold,
      ev.availableTickets,
      ev.checkedInCount,
      `${ev.attendancePercent}%`,
      `${ev.sellThroughPercent}%`,
      ev.revenue.toFixed(2),
    ]
      .map(escapeCsv)
      .join(',')
  );

  return [headers.join(','), ...rows].join('\n');
}
