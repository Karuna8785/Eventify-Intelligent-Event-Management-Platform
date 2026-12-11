import React from 'react';

export function AttendanceChart({ comparisons = [] }) {
  return (
    <div className="card">
      <h3 style={{ marginBottom: 'var(--space-4)', fontSize: '1.1rem' }}>
        Attendance Turnout by Event
      </h3>
      {comparisons.length === 0 ? (
        <p style={{ color: 'var(--ev-light-lilac)', margin: 0 }}>No attendance records yet.</p>
      ) : (
        <div className="bar-chart">
          {comparisons.map((ev) => (
            <div className="bar-row" key={ev.eventId}>
              <span style={{ fontWeight: 600, color: 'var(--ev-light-lilac)' }}>
                {ev.title.slice(0, 22)}
                {ev.title.length > 22 ? '…' : ''}
              </span>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${ev.attendancePercent}%` }} />
              </div>
              <strong style={{ textAlign: 'right' }}>{ev.attendancePercent}%</strong>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
