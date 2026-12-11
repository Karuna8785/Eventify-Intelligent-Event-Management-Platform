export const EVENTIFY_FAQ_SECTIONS = [
  {
    category: 'Account & Roles',
    items: [
      {
        q: 'What roles are supported in Eventify?',
        a: 'Eventify supports three distinct roles: Attendee (browse, book tickets, manage QR passes), Organizer (create events, scan QR tickets, view analytics, broadcast announcements), and Admin (manage users, roles, and platform-wide oversight).',
      },
      {
        q: 'Can I switch from Attendee to Organizer?',
        a: 'Yes! You can register directly as an Organizer or ask a platform Admin to update your role in the Admin Control Center.',
      },
    ],
  },
  {
    category: 'Tickets & QR Passes',
    items: [
      {
        q: 'How does Eventify prevent duplicate ticket usage?',
        a: 'Every QR code contains an HMAC-SHA256 signature tied to the booking ID, event ID, and user ID. Once scanned at the gate, the booking status transitions to checked_in and any subsequent scan is immediately blocked and logged.',
      },
      {
        q: 'Can I download my digital ticket for offline use?',
        a: 'Yes. Open My Tickets and click Download Digital Pass to save a self-contained printable HTML pass with your embedded QR code.',
      },
    ],
  },
  {
    category: 'Cancellations & Refunds',
    items: [
      {
        q: 'How are cancellation refunds calculated?',
        a: 'Cancellations made 48+ hours before event start receive a 100% refund. Cancellations 24–48 hours before receive 50%. Under 24 hours are non-refundable unless the organizer cancels the event (always 100% refunded).',
      },
    ],
  },
  {
    category: 'Organizer Analytics',
    items: [
      {
        q: 'What export formats are available for event reports?',
        a: 'Organizers can download real-time event comparison, revenue, and attendance reports in both CSV (spreadsheet-ready) and JSON formats from the Reports & Exports page.',
      },
    ],
  },
];
