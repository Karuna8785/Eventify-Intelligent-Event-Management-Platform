import React from 'react';
import { Megaphone } from 'lucide-react';
import { formatDateTime } from '../../utils/formatters.js';

export function AnnouncementHistoryList({ announcements = [] }) {
  if (!announcements || announcements.length === 0) return null;

  return (
    <div className="card" style={{ marginTop: 'var(--space-6)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.9rem' }}>
        <Megaphone size={18} color="#A56DE2" />
        <h3 style={{ margin: 0 }}>Recent Organizer Broadcasts</h3>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {announcements.map((ann) => (
          <div
            key={ann.id}
            style={{
              padding: '0.85rem 1rem',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(36, 16, 61, 0.5)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--ev-light-lilac)' }}>
              <span>{ann.eventTitle}</span>
              <span>{formatDateTime(ann.createdAt)}</span>
            </div>
            <strong style={{ display: 'block', margin: '0.2rem 0' }}>{ann.title}</strong>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ev-light-lilac)' }}>
              {ann.message}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
