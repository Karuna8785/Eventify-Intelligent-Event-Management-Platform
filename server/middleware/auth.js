import jwt from 'jsonwebtoken';
import { ENV } from '../config/env.js';
import { db } from '../db/store.js';
import { ForbiddenError, UnauthorizedError } from './errorHandler.js';

/**
 * Extracts bearer token from Authorization header or query string (?token=...).
 */
function extractToken(req) {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  if (req.query?.token && typeof req.query.token === 'string') {
    return req.query.token.trim();
  }
  return null;
}

export function signToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    },
    ENV.JWT_SECRET,
    { expiresIn: ENV.JWT_EXPIRES_IN }
  );
}

export function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash: _passwordHash, ...safe } = user;
  return safe;
}

export function requireAuth(req, _res, next) {
  const token = extractToken(req);
  if (!token) {
    return next(new UnauthorizedError('Missing authentication token'));
  }
  try {
    const payload = jwt.verify(token, ENV.JWT_SECRET);
    const user = db.findById('users', payload.sub);
    if (!user) {
      return next(new UnauthorizedError('User account no longer exists'));
    }
    if (user.isActive === false) {
      return next(new ForbiddenError('Account has been deactivated by an administrator'));
    }
    req.user = sanitizeUser(user);
    return next();
  } catch {
    return next(new UnauthorizedError('Invalid or expired authentication token'));
  }
}

export function optionalAuth(req, _res, next) {
  const token = extractToken(req);
  if (!token) return next();
  try {
    const payload = jwt.verify(token, ENV.JWT_SECRET);
    const user = db.findById('users', payload.sub);
    if (user && user.isActive !== false) {
      req.user = sanitizeUser(user);
    }
  } catch {
    // Ignore invalid optional tokens
  }
  return next();
}

export function requireRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ForbiddenError(
          `Role '${req.user.role}' is not permitted. Required: ${allowedRoles.join(', ')}`
        )
      );
    }
    return next();
  };
}
