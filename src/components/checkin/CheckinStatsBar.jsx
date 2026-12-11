import React from 'react';
import { CheckCircle2, ShieldAlert } from 'lucide-react';

export function CheckinStatsBar({ logs = [] }) {
  const validCount = logs.filter((l) => l.result === 'valid').length;
  const duplicateCount = logs.filter((l) => l.result === 'duplicate').length;
  const rejectedCount = logs.filter((l) => l.result !== 'valid' && l.result !== 'duplicate').length;
  const total = Math.max(1, logs.length);
  const validPct = Math.round((validCount / total) * 100);

  return (
    <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.75rem',
          marginBottom: '0.75rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle2 size={18} color="#A56DE2" />
          <strong>Live Gate Throughput</strong>
        </div>
        <div style={{ display: 'flex', gap: '1rem', fontSize: '0.86rem', color: 'var(--ev-light-lilac)' }}>
          <span>Approved: <strong style={{ color: 'var(--ev-pale-lavender)' }}>{validCount}</strong></span>
          <span>Duplicates Blocked: <strong style={{ color: 'var(--ev-pale-lavender)' }}>{duplicateCount}</strong></span>
          <span>
            <ShieldAlert size={13} style={{ verticalAlign: 'middle' }} /> Rejected:{' '}
            <strong style={{ color: 'var(--ev-pale-lavender)' }}>{rejectedCount}</strong>
          </span>
        </div>
      </div>

      <div className="bar-track">
        <div className="bar-fill" style={{ width: `${validPct}%` }} />
      </div>
    </div>
  );
}
