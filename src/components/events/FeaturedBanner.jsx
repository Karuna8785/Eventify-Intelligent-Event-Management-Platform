import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

export function FeaturedBanner() {
  return (
    <section
      className="card"
      style={{
        marginTop: 'var(--space-10)',
        background: 'var(--grad-hero)',
        borderColor: 'var(--ev-soft-amethyst)',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1.25rem',
      }}
    >
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
          <Sparkles size={18} color="#D6B6F5" />
          <span className="badge badge-light">10 Integrated Modules</span>
        </div>
        <h2 style={{ margin: '0 0 0.35rem', fontSize: '1.45rem' }}>
          Ready to host your next sold-out event?
        </h2>
        <p style={{ margin: 0, color: 'var(--ev-light-lilac)' }}>
          Launch event pages, sell tiered tickets, scan QR passes, and export real-time analytics.
        </p>
      </div>
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        <Link to="/modules" className="btn btn-secondary">
          Explore 10 Modules
        </Link>
        <Link to="/organizer/events" className="btn btn-light">
          Create Event
        </Link>
      </div>
    </section>
  );
}
