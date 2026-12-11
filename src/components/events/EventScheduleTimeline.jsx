import React from 'react';
import { Clock, Mic } from 'lucide-react';
import { Badge } from '../common/Badge.jsx';

export function EventScheduleTimeline({ schedule = [] }) {
  if (!schedule || schedule.length === 0) return null;

  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
        <Clock size={18} color="#A56DE2" />
        <h3 style={{ margin: 0 }}>Event Schedule &amp; Lineup</h3>
      </div>

      <div className="timeline-list">
        {schedule.map((item, index) => (
          <div className="timeline-item" key={`${item.time}-${index}`}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.75rem',
                marginBottom: '0.25rem',
              }}
            >
              <strong>{item.title}</strong>
              <Badge variant="soft">{item.time}</Badge>
            </div>
            {item.speaker && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  fontSize: '0.84rem',
                  color: 'var(--ev-light-lilac)',
                }}
              >
                <Mic size={13} color="#A56DE2" />
                <span>{item.speaker}</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
