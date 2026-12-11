import express from 'express';
import { USER_ROLES } from '../config/constants.js';
import { db } from '../db/store.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { asyncHandler, NotFoundError } from '../middleware/errorHandler.js';
import { requireFields } from '../middleware/validate.js';
import {
  cancelBooking,
  createBooking,
  getBookingById,
  getUserBookings,
  listAttendees,
} from '../services/bookingService.js';
import { buildDownloadableTicketHtml, generateQrAssets } from '../services/qrService.js';

const router = express.Router();

router.get(
  '/my',
  requireAuth,
  asyncHandler(async (req, res) => {
    const bookings = getUserBookings(req.user.id);
    res.json({ success: true, data: { bookings } });
  })
);

router.get(
  '/attendees',
  requireAuth,
  requireRole(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN),
  asyncHandler(async (req, res) => {
    const attendees = listAttendees({
      eventId: req.query.eventId,
      organizerId: req.user.id,
      actorRole: req.user.role,
      status: req.query.status,
      search: req.query.search,
    });
    res.json({ success: true, data: { attendees } });
  })
);

router.get(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const booking = getBookingById(req.params.id, req.user);
    res.json({ success: true, data: { booking } });
  })
);

router.get(
  '/:id/ticket-pass',
  requireAuth,
  asyncHandler(async (req, res) => {
    const booking = getBookingById(req.params.id, req.user);
    const event = db.findById('events', booking.eventId);
    const user = db.findById('users', booking.userId) || req.user;
    if (!event) {
      throw new NotFoundError('Associated event not found');
    }
    const { dataUrl } = await generateQrAssets(booking.qrPayload);
    const html = buildDownloadableTicketHtml({ booking, event, user, qrDataUrl: dataUrl });
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="Eventify-Pass-${booking.ticketCode}.html"`
    );
    res.send(html);
  })
);

router.post(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    requireFields(req.body, ['eventId', 'tierId']);
    const booking = await createBooking(req.body, req.user);
    res.status(201).json({ success: true, data: { booking } });
  })
);

router.post(
  '/:id/cancel',
  requireAuth,
  asyncHandler(async (req, res) => {
    const booking = cancelBooking(req.params.id, req.user, req.body?.reason);
    res.json({ success: true, data: { booking } });
  })
);

export default router;
