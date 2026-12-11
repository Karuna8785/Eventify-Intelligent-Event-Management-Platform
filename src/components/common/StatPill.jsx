import React from 'react';

export function StatPill({ label, value }) {
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.5rem',
        padding: '0.45rem 0.9rem',
        borderRadius: 'var(--radius-full)',
        background: 'rgba(75, 30, 122, 0.7)',
        border: '1px solid var(--border-strong)',
        fontSize: '0.84rem',
      }}
    >
      <span style={{ color: 'var(--ev-light-lilac)' }}>{label}:</span>
      <strong style={{ color: 'var(--ev-pale-lavender)' }}>{value}</strong>
    </div>
  );
}
