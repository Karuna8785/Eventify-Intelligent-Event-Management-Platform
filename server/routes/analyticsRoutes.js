import express from 'express';
import { USER_ROLES } from '../config/constants.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { generateAnalyticsCsv, getOrganizerAnalytics } from '../services/analyticsService.js';

const router = express.Router();

router.get(
  '/dashboard',
  requireAuth,
  requireRole(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN),
  asyncHandler(async (req, res) => {
    const analytics = getOrganizerAnalytics(req.user);
    res.json({ success: true, data: analytics });
  })
);

router.get(
  '/export/csv',
  requireAuth,
  requireRole(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN),
  asyncHandler(async (req, res) => {
    const csv = generateAnalyticsCsv(req.user);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="eventify-analytics-report.csv"');
    res.send(csv);
  })
);

router.get(
  '/export/json',
  requireAuth,
  requireRole(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN),
  asyncHandler(async (req, res) => {
    const analytics = getOrganizerAnalytics(req.user);
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="eventify-analytics-report.json"');
    res.send(JSON.stringify(analytics, null, 2));
  })
);

export default router;
