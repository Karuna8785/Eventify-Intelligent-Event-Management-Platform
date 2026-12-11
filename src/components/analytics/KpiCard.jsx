import React from 'react';

export function KpiCard({ label, value, hint, icon: Icon }) {
  return (
    <div className="card kpi-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="kpi-label">{label}</span>
        {Icon && (
          <span
            style={{
              width: 34,
              height: 34,
              borderRadius: '10px',
              background: 'rgba(165, 109, 226, 0.2)',
              display: 'grid',
              placeItems: 'center',
              color: 'var(--ev-light-lilac)',
            }}
          >
            <Icon size={17} />
          </span>
        )}
      </div>
      <div className="kpi-value">{value}</div>
      {hint && <div className="kpi-trend">{hint}</div>}
    </div>
  );
}
