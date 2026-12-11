import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Bell,
  CalendarPlus,
  Compass,
  QrCode,
  ShieldCheck,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { EventCard } from '../components/events/EventCard.jsx';
import { FeaturedBanner } from '../components/events/FeaturedBanner.jsx';
import { LoadingSpinner } from '../components/common/LoadingSpinner.jsx';
import { eventApi } from '../services/eventApi.js';

const HIGHLIGHTS = [
  {
    icon: Compass,
    title: 'Smart Event Discovery',
    desc: 'Search and filter upcoming events by city, category, date range, and ticket price.',
  },
  {
    icon: QrCode,
    title: 'Cryptographic QR Passes',
    desc: 'Every booking generates a unique HMAC-signed QR code & downloadable digital pass.',
  },
  {
    icon: ShieldCheck,
    title: 'Duplicate-Proof Check-In',
    desc: 'Instant venue validation blocks forged or already-scanned tickets in real time.',
  },
  {
    icon: BarChart3,
    title: 'Live Analytics & Exports',
    desc: 'Track revenue, attendance percentages, sell-through rates, and export CSV/JSON reports.',
  },
];

export function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    eventApi
      .list({ featured: true, limit: 3 })
      .then((data) => setFeatured(data.events || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container">
      <section className="hero-banner">
        <span className="badge badge-light" style={{ marginBottom: '1rem' }}>
          <Sparkles size={13} /> Intelligent Event Management Platform
        </span>
        <h1 className="hero-title">
          Create, Book &amp; Validate Unforgettable Events in One Unified Hub
        </h1>
        <p className="hero-subtitle">
          Eventify connects event organizers and attendees with seamless online ticketing,
          tamper-proof QR check-ins, automated notifications, and real-time revenue analytics.
        </p>
        <div className="hero-actions">
          <Link to="/explore" className="btn btn-light btn-lg">
            <Compass size={18} /> Explore Upcoming Events
          </Link>
          <Link to="/organizer/events" className="btn btn-secondary btn-lg">
            <CalendarPlus size={18} /> Host an Event
          </Link>
        </div>
      </section>

      <section style={{ marginBottom: 'var(--space-10)' }}>
        <div className="grid-4">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div className="card" key={item.title}>
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 12,
                    background: 'var(--grad-accent)',
                    display: 'grid',
                    placeItems: 'center',
                    marginBottom: '0.9rem',
                  }}
                >
                  <Icon size={20} color="#F3E8FF" />
                </div>
                <h3 style={{ fontSize: '1.05rem', marginBottom: '0.4rem' }}>{item.title}</h3>
                <p style={{ color: 'var(--ev-light-lilac)', fontSize: '0.88rem', margin: 0 }}>
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <div className="page-header">
          <div>
            <h2 className="page-title">Featured Events</h2>
            <p className="page-subtitle">Hand-picked conferences, concerts, and workshops</p>
          </div>
          <Link to="/explore" className="btn btn-secondary btn-sm">
            View All Events <ArrowRight size={15} />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading featured events..." />
        ) : (
          <div className="grid-3">
            {featured.map((ev) => (
              <EventCard key={ev.id} event={ev} />
            ))}
          </div>
        )}
      </section>

      <FeaturedBanner />
    </div>
  );
}
