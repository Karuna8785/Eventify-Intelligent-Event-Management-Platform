import express from 'express';
import { USER_ROLES } from '../config/constants.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { requireFields } from '../middleware/validate.js';
import { listCheckinLogs, validateAndCheckIn } from '../services/checkinService.js';

const router = express.Router();

router.post(
  '/validate',
  requireAuth,
  requireRole(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN),
  asyncHandler(async (req, res) => {
    requireFields(req.body, ['qrInput']);
    const result = validateAndCheckIn(req.body, req.user);
    res.json({ success: true, data: result });
  })
);

router.get(
  '/logs',
  requireAuth,
  requireRole(USER_ROLES.ORGANIZER, USER_ROLES.ADMIN),
  asyncHandler(async (req, res) => {
    const logs = listCheckinLogs({
      eventId: req.query.eventId,
      staffUser: req.user,
    });
    res.json({ success: true, data: { logs } });
  })
);

export default router;
