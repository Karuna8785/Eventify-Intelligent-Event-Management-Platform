import express from 'express';
import { USER_ROLES } from '../config/constants.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { requireFields } from '../middleware/validate.js';
import {
  listAnnouncements,
  listUserNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  sendEventReminders,
  sendOrganizerAnnouncement,
} from '../services/notificationService.js';

const router = express.Router();

router.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const data = listUserNotifications(req.user.id, {
      unreadOnly: req.query.unreadOnly === 'true',
    });
    res.json({ success: true, data });
  })
);

router.post(
  '/read-all',
  requireAuth,
  asyncHandler(async (req, res) => {
    const result = markAllNotificationsRead(req.user.id);
    res.json({ success: true, data: result });
  })
);

router.post(
  '/:id/read',
  requireAuth,
  asyncHandler(async (req, res) => {
    const notification = markNotificationRead(req.params.id, req.user.id);
    res.json({ success: true, data: { notification } });
  })
);

router.get(
  '/announcements',
  requireAuth,
  asyncHandler(async (req, res) => {
    const announcements = listAnnouncements(req.query.eventId);
    res.json({ success: true, data: { announcements } });
  })
);

router.post(
  '/announcements',
  requireAuth,
  requireRole(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN),
  asyncHandler(async (req, res) => {
    requireFields(req.body, ['eventId', 'title', 'message']);
    const announcement = sendOrganizerAnnouncement({
      eventId: req.body.eventId,
      organizerId: req.user.id,
      organizerRole: req.user.role,
      title: req.body.title,
      message: req.body.message,
    });
    res.status(201).json({ success: true, data: { announcement } });
  })
);

router.post(
  '/reminders',
  requireAuth,
  requireRole(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN),
  asyncHandler(async (req, res) => {
    requireFields(req.body, ['eventId']);
    const result = sendEventReminders({
      eventId: req.body.eventId,
      organizerId: req.user.id,
      organizerRole: req.user.role,
    });
    res.json({ success: true, data: result });
  })
);

export default router;
