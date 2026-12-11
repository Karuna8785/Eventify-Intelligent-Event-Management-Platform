import express from 'express';
import { USER_ROLES } from '../config/constants.js';
import { optionalAuth, requireAuth, requireRole } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { requireFields } from '../middleware/validate.js';
import {
  cancelEvent,
  createEvent,
  deleteEvent,
  discoverEvents,
  getEventById,
  updateEvent,
} from '../services/eventService.js';

const router = express.Router();

router.get(
  '/',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const result = discoverEvents(req.query, req.user || null);
    res.json({ success: true, data: result });
  })
);

router.get(
  '/:id',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const event = getEventById(req.params.id);
    res.json({ success: true, data: { event } });
  })
);

router.post(
  '/',
  requireAuth,
  requireRole(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN),
  asyncHandler(async (req, res) => {
    requireFields(req.body, ['title', 'description', 'venue', 'location', 'startDate']);
    const event = createEvent(req.body, req.user);
    res.status(201).json({ success: true, data: { event } });
  })
);

router.put(
  '/:id',
  requireAuth,
  requireRole(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN),
  asyncHandler(async (req, res) => {
    const event = updateEvent(req.params.id, req.body, req.user);
    res.json({ success: true, data: { event } });
  })
);

router.post(
  '/:id/cancel',
  requireAuth,
  requireRole(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN),
  asyncHandler(async (req, res) => {
    const event = cancelEvent(req.params.id, req.user, req.body?.reason);
    res.json({ success: true, data: { event } });
  })
);

router.delete(
  '/:id',
  requireAuth,
  requireRole(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN),
  asyncHandler(async (req, res) => {
    const result = deleteEvent(req.params.id, req.user);
    res.json({ success: true, data: result });
  })
);

export default router;
