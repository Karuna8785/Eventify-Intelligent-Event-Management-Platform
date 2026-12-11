/**
 * Core domain constants for Eventify platform.
 */

export const USER_ROLES = {
  ATTENDEE: 'attendee',
  ORGANIZER: 'organizer',
  ADMIN: 'admin',
};

export const EVENT_CATEGORIES = [
  'Technology',
  'Music & Concerts',
  'Business & Networking',
  'Workshops & Training',
  'Arts & Culture',
  'Sports & Fitness',
  'Food & Drink',
  'Community & Charity',
];

export const EVENT_STATUS = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
  CANCELLED: 'cancelled',
  COMPLETED: 'completed',
};

export const TICKET_CATEGORIES = {
  GENERAL: 'general',
  PREMIUM: 'premium',
  VIP: 'vip',
  EARLY_BIRD: 'early_bird',
};

export const BOOKING_STATUS = {
  CONFIRMED: 'confirmed',
  CANCELLED: 'cancelled',
  CHECKED_IN: 'checked_in',
  REFUNDED: 'refunded',
};

export const NOTIFICATION_TYPES = {
  BOOKING_CONFIRMATION: 'booking_confirmation',
  EVENT_REMINDER: 'event_reminder',
  CANCELLATION_ALERT: 'cancellation_alert',
  ORGANIZER_ANNOUNCEMENT: 'organizer_announcement',
  CHECKIN_RECEIPT: 'checkin_receipt',
};

export const CANCELLATION_RULES = {
  FULL_REFUND_HOURS_BEFORE: 48,
  PARTIAL_REFUND_HOURS_BEFORE: 24,
  PARTIAL_REFUND_PERCENTAGE: 50,
  NO_REFUND_HOURS_BEFORE: 24,
};

export const CHECKIN_RESULT = {
  VALID: 'valid',
  DUPLICATE: 'duplicate',
  INVALID_SIGNATURE: 'invalid_signature',
  NOT_FOUND: 'not_found',
  CANCELLED: 'cancelled',
  WRONG_EVENT: 'wrong_event',
};
