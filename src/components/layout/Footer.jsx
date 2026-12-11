import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <Sparkles size={18} color="#A56DE2" />
          <strong>Eventify</strong>
          <span>— Intelligent Event Management, QR Ticketing & Real-Time Analytics</span>
        </div>
        <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap' }}>
          <Link to="/explore">Discover Events</Link>
          <Link to="/my-tickets">Digital Tickets</Link>
          <Link to="/organizer">Organizer Hub</Link>
          <Link to="/policy">Ticketing Policy</Link>
          <Link to="/faq">FAQ</Link>
          <Link to="/modules">10 Modules</Link>
          <Link to="/notifications">Updates</Link>
        </div>
      </div>
    </footer>
  );
}
