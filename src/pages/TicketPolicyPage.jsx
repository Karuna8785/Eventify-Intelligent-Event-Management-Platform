import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, QrCode, RefreshCw, ShieldCheck } from 'lucide-react';

export function TicketPolicyPage() {
  return (
    <div className="container" style={{ maxWidth: 920 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Ticketing, QR Security &amp; Cancellation Rules</h1>
          <p className="page-subtitle">
            Transparent booking terms, cryptographic QR verification, and automated refund tiers
          </p>
        </div>
        <Link to="/explore" className="btn btn-primary btn-sm">
          Browse Events
        </Link>
      </div>

      <div className="grid-2" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
            <RefreshCw size={20} color="#A56DE2" />
            <h3 style={{ margin: 0 }}>Tiered Cancellation &amp; Refunds</h3>
          </div>
          <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem', color: 'var(--ev-light-lilac)' }}>
            <li>
              <strong style={{ color: 'var(--ev-pale-lavender)' }}>48+ hours before event:</strong>{' '}
              100% full refund automatically calculated and ticket capacity released.
            </li>
            <li>
              <strong style={{ color: 'var(--ev-pale-lavender)' }}>24–48 hours before event:</strong>{' '}
              50% partial refund applied upon cancellation.
            </li>
            <li>
              <strong style={{ color: 'var(--ev-pale-lavender)' }}>Under 24 hours before event:</strong>{' '}
              Non-refundable, though organizer-initiated cancellations always trigger 100% refunds.
            </li>
          </ul>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
            <QrCode size={20} color="#A56DE2" />
            <h3 style={{ margin: 0 }}>HMAC-Signed QR Passes</h3>
          </div>
          <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem', color: 'var(--ev-light-lilac)' }}>
            <li>
              <ShieldCheck size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              Every confirmed booking receives a unique, cryptographically signed QR code.
            </li>
            <li>
              <CheckCircle2 size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              Venue check-in validates signature authenticity, event match, and active status.
            </li>
            <li>
              <Clock size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              Once scanned, the ticket is locked as <code>checked_in</code> to prevent duplicate entry.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
