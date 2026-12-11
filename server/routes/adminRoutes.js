import express from 'express';
import { USER_ROLES } from '../config/constants.js';
import { db } from '../db/store.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { adminUpdateUserRole, listAllUsers } from '../services/authService.js';

const router = express.Router();

router.get(
  '/users',
  requireAuth,
  requireRole(USER_ROLES.ADMIN),
  asyncHandler(async (_req, res) => {
    const users = listAllUsers();
    res.json({ success: true, data: { users } });
  })
);

router.patch(
  '/users/:id',
  requireAuth,
  requireRole(USER_ROLES.ADMIN),
  asyncHandler(async (req, res) => {
    const user = adminUpdateUserRole(req.params.id, req.body);
    res.json({ success: true, data: { user } });
  })
);

router.get(
  '/overview',
  requireAuth,
  requireRole(USER_ROLES.ADMIN),
  asyncHandler(async (_req, res) => {
    const users = db.getCollection('users');
    const events = db.getCollection('events');
    const bookings = db.getCollection('bookings');
    const checkins = db.getCollection('checkins');
    res.json({
      success: true,
      data: {
        totalUsers: users.length,
        organizers: users.filter((u) => u.role === USER_ROLES.ORGANIZER).length,
        attendees: users.filter((u) => u.role === USER_ROLES.ATTENDEE).length,
        totalEvents: events.length,
        totalBookings: bookings.length,
        totalCheckins: checkins.length,
      },
    });
  })
);

export default router;
