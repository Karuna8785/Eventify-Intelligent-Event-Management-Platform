import React from 'react';

export function EventComparisonChart({ comparisons = [] }) {
  return (
    <div className="card">
      <h3 style={{ marginBottom: 'var(--space-4)', fontSize: '1.1rem' }}>
        Sell-Through &amp; Attendance Comparison
      </h3>
      {comparisons.length === 0 ? (
        <p style={{ color: 'var(--ev-light-lilac)', margin: 0 }}>No events to compare yet.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {comparisons.map((ev) => (
            <div key={ev.eventId}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.86rem',
                  marginBottom: '0.35rem',
                }}
              >
                <strong>{ev.title}</strong>
                <span style={{ color: 'var(--ev-light-lilac)' }}>
                  Sold {ev.sellThroughPercent}% &bull; Attended {ev.attendancePercent}%
                </span>
              </div>
              <div className="bar-track" style={{ marginBottom: 4 }}>
                <div className="bar-fill" style={{ width: `${ev.sellThroughPercent}%` }} />
              </div>
              <div className="bar-track">
                <div
                  className="bar-fill"
                  style={{
                    width: `${ev.attendancePercent}%`,
                    background: 'linear-gradient(90deg, #A56DE2 0%, #D6B6F5 100%)',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
