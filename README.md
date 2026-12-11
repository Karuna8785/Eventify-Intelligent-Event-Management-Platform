# Eventify — Intelligent Event Management & Ticket-Booking Platform

Eventify is a full-stack event management and ticket-booking platform that connects event organizers with attendees through one centralized system.

## Core Objectives
- Simplify event creation and management
- Enable convenient online ticket booking
- Prevent duplicate ticket usage with cryptographic QR validation
- Automate attendee verification
- Provide real-time event analytics & downloadable reports

## 10 Major Modules
1. **User Authentication & Roles** — Registration, login, profile management, and `attendee`, `organizer`, and `admin` roles.
2. **Event Discovery** — Browse upcoming events, search, and filter by location, category, date, and price.
3. **Event Creation & Management** — Create events with images, descriptions, venues, schedules, and capacity.
4. **Ticket Booking System** — General Admission and Premium ticket categories, live availability, booking, and cancellation rules.
5. **QR Ticket Generation** — Unique HMAC-signed QR codes for confirmed bookings and downloadable digital tickets.
6. **QR Check-in & Validation** — Scan tickets, verify booking authenticity, prevent duplicate entry, and track check-ins.
7. **Organizer Dashboard** — Total bookings, revenue, ticket availability, attendance, and event performance.
8. **Attendee Management** — View attendee lists, booking history, check-in status, and registration details.
9. **Notifications & Communication** — Booking confirmations, event reminders, cancellation alerts, and organizer announcements.
10. **Reports & Analytics** — Revenue reports, attendance percentages, ticket sales, event comparisons, and CSV/JSON exports.

## Quick Start
```bash
npm install
npm run dev
```
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api`
