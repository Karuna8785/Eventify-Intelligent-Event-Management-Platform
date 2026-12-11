import React from 'react';
import { formatCurrency } from '../../utils/formatters.js';

export function RevenueChart({ items = [], title = 'Revenue Breakdown' }) {
  const maxRevenue = Math.max(1, ...items.map((item) => Number(item.revenue || 0)));

  return (
    <div className="card">
      <h3 style={{ marginBottom: 'var(--space-4)', fontSize: '1.1rem' }}>{title}</h3>
      {items.length === 0 ? (
        <p style={{ color: 'var(--ev-light-lilac)', margin: 0 }}>No revenue data recorded yet.</p>
      ) : (
        <div className="bar-chart">
          {items.map((item) => {
            const pct = Math.round((Number(item.revenue || 0) / maxRevenue) * 100);
            return (
              <div className="bar-row" key={item.label}>
                <span style={{ fontWeight: 600, color: 'var(--ev-light-lilac)' }}>{item.label}</span>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${pct}%` }} />
                </div>
                <strong style={{ textAlign: 'right' }}>{formatCurrency(item.revenue)}</strong>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
