import React from 'react';
import { Award, TrendingUp } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters.js';

export function OrganizerInsightsPanel({ summary, comparisons = [] }) {
  if (!summary) return null;
  const topEvent = [...comparisons].sort((a, b) => b.revenue - a.revenue)[0];

  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.9rem' }}>
        <TrendingUp size={18} color="#A56DE2" />
        <h3 style={{ margin: 0 }}>Executive Insights</h3>
      </div>

      <div className="grid-2">
        <div
          style={{
            padding: '1rem',
            borderRadius: 'var(--radius-md)',
            background: 'rgba(36, 16, 61, 0.5)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div style={{ fontSize: '0.8rem', color: 'var(--ev-light-lilac)', marginBottom: 4 }}>
            Top Performing Event
          </div>
          {topEvent ? (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Award size={16} color="#D6B6F5" />
                <strong>{topEvent.title}</strong>
              </div>
              <div style={{ fontSize: '0.86rem', color: 'var(--ev-soft-amethyst)', marginTop: 4 }}>
                {formatCurrency(topEvent.revenue)} revenue &bull; {topEvent.ticketsSold} tickets sold
              </div>
            </>
          ) : (
            <span>No events yet</span>
          )}
        </div>

        <div
          style={{
            padding: '1rem',
            borderRadius: 'var(--radius-md)',
            background: 'rgba(36, 16, 61, 0.5)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div style={{ fontSize: '0.8rem', color: 'var(--ev-light-lilac)', marginBottom: 4 }}>
            Overall Capacity Utilization
          </div>
          <strong>{summary.sellThroughRate}% Sold</strong>
          <div style={{ fontSize: '0.86rem', color: 'var(--ev-soft-amethyst)', marginTop: 4 }}>
            {summary.totalTicketsSold} of {summary.totalCapacity} total seats filled
          </div>
        </div>
      </div>
    </div>
  );
}
