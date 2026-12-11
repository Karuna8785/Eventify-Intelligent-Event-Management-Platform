# Eventify QR Security Model

Every ticket QR code encodes a JSON payload signed with HMAC-SHA256 (`ticketCode|bookingId|eventId|userId`). Verification uses constant-time comparison (`crypto.timingSafeEqual`) to reject forged or tampered passes, and transitions checked-in bookings to `checked_in` to block duplicate entry.
