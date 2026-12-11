import React from 'react';
import { Building2, MapPin, ShieldCheck, Users } from 'lucide-react';

export function VenueDetailsCard({ event }) {
  if (!event) return null;
  const capacityPct =
    event.totalCapacity > 0
      ? Math.round((event.totalSold / event.totalCapacity) * 100)
      : 0;

  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.9rem' }}>
        <Building2 size={18} color="#A56DE2" />
        <h3 style={{ margin: 0 }}>Venue &amp; Capacity</h3>
      </div>

      <div className="event-meta-list" style={{ marginBottom: '1rem' }}>
        <div className="event-meta-item">
          <MapPin size={15} color="#A56DE2" />
          <span>
            <strong>{event.venue}</strong> &mdash; {event.location}
          </span>
        </div>
        <div className="event-meta-item">
          <Users size={15} color="#A56DE2" />
          <span>
            {event.totalSold} booked &bull; {event.availableTickets} seats remaining ({capacityPct}% full)
          </span>
        </div>
        <div className="event-meta-item">
          <ShieldCheck size={15} color="#A56DE2" />
          <span>Express QR code gate check-in enabled</span>
        </div>
      </div>

      <div className="bar-track">
        <div className="bar-fill" style={{ width: `${capacityPct}%` }} />
      </div>
    </div>
  );
}
