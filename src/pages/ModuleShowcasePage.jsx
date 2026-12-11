import React from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  CalendarPlus,
  Compass,
  LayoutDashboard,
  QrCode,
  ShieldCheck,
  Ticket,
  UserCheck,
  Users,
} from 'lucide-react';
import { Badge } from '../components/common/Badge.jsx';

const MODULES = [
  { id: 1, icon: UserCheck, title: 'User Authentication & Roles', route: '/auth', desc: 'Registration, login, profile management, and attendee/organizer/admin RBAC.' },
  { id: 2, icon: Compass, title: 'Event Discovery', route: '/explore', desc: 'Search and filter upcoming events by location, category, date, and price.' },
  { id: 3, icon: CalendarPlus, title: 'Event Creation & Management', route: '/organizer/events', desc: 'Create events with images, descriptions, venues, schedules, and capacity.' },
  { id: 4, icon: Ticket, title: 'Ticket Booking System', route: '/explore', desc: 'General & Premium ticket tiers, live availability, booking & refund rules.' },
  { id: 5, icon: QrCode, title: 'QR Ticket Generation', route: '/my-tickets', desc: 'Unique HMAC-signed QR codes and downloadable digital passes.' },
  { id: 6, icon: ShieldCheck, title: 'QR Check-In & Validation', route: '/organizer/checkin', desc: 'Scan tickets, verify authenticity, block duplicate entry, and log check-ins.' },
  { id: 7, icon: LayoutDashboard, title: 'Organizer Dashboard', route: '/organizer', desc: 'Total bookings, revenue, ticket availability, attendance, and performance.' },
  { id: 8, icon: Users, title: 'Attendee Management', route: '/organizer/attendees', desc: 'Attendee lists, booking history, check-in status, and registration details.' },
  { id: 9, icon: Bell, title: 'Notifications & Communication', route: '/notifications', desc: 'Booking confirmations, reminders, cancellation alerts, and announcements.' },
  { id: 10, icon: BarChart3, title: 'Reports & Analytics', route: '/organizer/reports', desc: 'Revenue reports, attendance %, event comparisons, and CSV/JSON exports.' },
];

export function ModuleShowcasePage() {
  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Eventify 10-Module Platform Architecture</h1>
          <p className="page-subtitle">
            Explore every integrated capability across attendee, organizer, and admin workflows
          </p>
        </div>
        <Badge variant="primary">10 / 10 Modules Live</Badge>
      </div>

      <div className="grid-2">
        {MODULES.map((m) => {
          const Icon = m.icon;
          return (
            <Link to={m.route} className="card card-interactive" key={m.id}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '0.6rem' }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    background: 'var(--grad-accent)',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <Icon size={19} color="#F3E8FF" />
                </div>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--ev-soft-amethyst)', fontWeight: 700 }}>
                    MODULE {m.id}
                  </span>
                  <h3 style={{ margin: 0, fontSize: '1.08rem' }}>{m.title}</h3>
                </div>
              </div>
              <p style={{ margin: 0, color: 'var(--ev-light-lilac)', fontSize: '0.9rem' }}>{m.desc}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
