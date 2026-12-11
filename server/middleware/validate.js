import { BadRequestError } from './errorHandler.js';

export function requireFields(body, fields) {
  const missing = fields.filter((field) => {
    const value = body?.[field];
    return value === undefined || value === null || (typeof value === 'string' && value.trim() === '');
  });
  if (missing.length > 0) {
    throw new BadRequestError(`Missing required fields: ${missing.join(', ')}`, { missing });
  }
}

export function isValidEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isPositiveNumber(val) {
  const num = Number(val);
  return Number.isFinite(num) && num >= 0;
}

export function parsePagination(query) {
  const page = Math.max(1, Number.parseInt(query?.page || '1', 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(query?.limit || '12', 10) || 12));
  return { page, limit, offset: (page - 1) * limit };
}
