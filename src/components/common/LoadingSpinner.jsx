import React from 'react';

export function LoadingSpinner({ label = 'Loading Eventify...' }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.85rem',
        padding: '3rem 1rem',
      }}
    >
      <div className="spinner" />
      <span style={{ color: 'var(--ev-light-lilac)', fontSize: '0.92rem' }}>{label}</span>
    </div>
  );
}
