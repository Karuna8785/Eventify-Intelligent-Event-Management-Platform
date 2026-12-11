import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { USER_ROLES } from '../config/constants.js';
import { db } from '../db/store.js';
import { sanitizeUser, signToken } from '../middleware/auth.js';
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
  UnauthorizedError,
} from '../middleware/errorHandler.js';
import { isValidEmail } from '../middleware/validate.js';

export async function registerUser({ name, email, password, role = USER_ROLES.ATTENDEE, phone = '', organization = '' }) {
  if (!isValidEmail(email)) {
    throw new BadRequestError('Please provide a valid email address');
  }
  if (typeof password !== 'string' || password.length < 6) {
    throw new BadRequestError('Password must be at least 6 characters long');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = db.findOne('users', (u) => u.email === normalizedEmail);
  if (existing) {
    throw new ConflictError('An account with this email already exists');
  }

  // Self-registration permits attendee or organizer; admin is granted by existing admins
  const allowedSelfRoles = [USER_ROLES.ATTENDEE, USER_ROLES.ORGANIZER];
  const assignedRole = allowedSelfRoles.includes(role) ? role : USER_ROLES.ATTENDEE;

  const passwordHash = await bcrypt.hash(password, 10);
  const now = new Date().toISOString();

  const user = db.insert('users', {
    id: `usr-${uuidv4().slice(0, 8)}`,
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    role: assignedRole,
    phone: phone.trim(),
    organization: organization.trim(),
    bio: '',
    avatarColor: '#7038A5',
    isActive: true,
    createdAt: now,
    updatedAt: now,
  });

  const token = signToken(user);
  return { user: sanitizeUser(user), token };
}

export async function loginUser({ email, password }) {
  if (!isValidEmail(email) || !password) {
    throw new BadRequestError('Email and password are required');
  }
  const normalizedEmail = email.trim().toLowerCase();
  const user = db.findOne('users', (u) => u.email === normalizedEmail);
  if (!user) {
    throw new UnauthorizedError('Invalid email or password');
  }
  if (user.isActive === false) {
    throw new UnauthorizedError('Account is deactivated. Contact support.');
  }

  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const token = signToken(user);
  return { user: sanitizeUser(user), token };
}

export function getUserProfile(userId) {
  const user = db.findById('users', userId);
  if (!user) {
    throw new NotFoundError('User not found');
  }
  return sanitizeUser(user);
}

export function updateUserProfile(userId, updates) {
  const allowed = ['name', 'phone', 'organization', 'bio'];
  const patch = {};
  for (const key of allowed) {
    if (updates[key] !== undefined) {
      patch[key] = typeof updates[key] === 'string' ? updates[key].trim() : updates[key];
    }
  }
  if (patch.name !== undefined && patch.name.length < 2) {
    throw new BadRequestError('Name must be at least 2 characters long');
  }

  const updated = db.updateById('users', userId, (current) => ({
    ...current,
    ...patch,
    updatedAt: new Date().toISOString(),
  }));

  if (!updated) {
    throw new NotFoundError('User not found');
  }
  return sanitizeUser(updated);
}

export async function changeUserPassword(userId, { currentPassword, newPassword }) {
  const user = db.findById('users', userId);
  if (!user) {
    throw new NotFoundError('User not found');
  }
  const valid = await bcrypt.compare(currentPassword || '', user.passwordHash);
  if (!valid) {
    throw new UnauthorizedError('Current password is incorrect');
  }
  if (typeof newPassword !== 'string' || newPassword.length < 6) {
    throw new BadRequestError('New password must be at least 6 characters long');
  }
  const passwordHash = await bcrypt.hash(newPassword, 10);
  db.updateById('users', userId, { passwordHash });
  return { updated: true };
}

export function listAllUsers() {
  return db.getCollection('users').map(sanitizeUser);
}

export function adminUpdateUserRole(targetUserId, { role, isActive }) {
  if (role && !Object.values(USER_ROLES).includes(role)) {
    throw new BadRequestError('Invalid role specified');
  }
  const updated = db.updateById('users', targetUserId, (current) => ({
    ...current,
    ...(role ? { role } : {}),
    ...(typeof isActive === 'boolean' ? { isActive } : {}),
    updatedAt: new Date().toISOString(),
  }));
  if (!updated) {
    throw new NotFoundError('Target user not found');
  }
  return sanitizeUser(updated);
}
