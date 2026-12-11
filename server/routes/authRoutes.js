import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { requireFields } from '../middleware/validate.js';
import {
  changeUserPassword,
  getUserProfile,
  loginUser,
  registerUser,
  updateUserProfile,
} from '../services/authService.js';

const router = express.Router();

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    requireFields(req.body, ['name', 'email', 'password']);
    const result = await registerUser(req.body);
    res.status(201).json({ success: true, data: result });
  })
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    requireFields(req.body, ['email', 'password']);
    const result = await loginUser(req.body);
    res.json({ success: true, data: result });
  })
);

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const profile = getUserProfile(req.user.id);
    res.json({ success: true, data: { user: profile } });
  })
);

router.put(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const updated = updateUserProfile(req.user.id, req.body);
    res.json({ success: true, data: { user: updated } });
  })
);

router.post(
  '/change-password',
  requireAuth,
  asyncHandler(async (req, res) => {
    requireFields(req.body, ['currentPassword', 'newPassword']);
    const result = await changeUserPassword(req.user.id, req.body);
    res.json({ success: true, data: result });
  })
);

export default router;
