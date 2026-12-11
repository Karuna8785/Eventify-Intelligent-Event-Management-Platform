import React from 'react';
import { formatCurrency } from '../../utils/formatters.js';

export function BookingSummaryCard({ tier, quantity }) {
  if (!tier) return null;
  const subtotal = Number(tier.price) * Number(quantity || 1);

  return (
    <div
      style={{
        padding: '0.9rem 1rem',
        borderRadius: 'var(--radius-md)',
        background: 'rgba(36, 16, 61, 0.6)',
        border: '1px solid var(--border-subtle)',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.45rem',
        fontSize: '0.88rem',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span style={{ color: 'var(--ev-light-lilac)' }}>
          {tier.name} &times; {quantity}
        </span>
        <span>{formatCurrency(subtotal)}</span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span style={{ color: 'var(--ev-light-lilac)' }}>QR Pass &amp; Platform Fee</span>
        <span>Included</span>
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          paddingTop: '0.45rem',
          borderTop: '1px solid var(--border-subtle)',
          fontWeight: 800,
          fontSize: '1rem',
        }}
      >
        <span>Total Due</span>
        <span>{formatCurrency(subtotal)}</span>
      </div>
    </div>
  );
}
