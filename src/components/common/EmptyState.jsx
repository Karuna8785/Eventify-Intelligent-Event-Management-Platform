import React from 'react';

export function EmptyState({ icon: Icon, title, description, action = null }) {
  return (
    <div className="empty-state">
      {Icon && (
        <div
          style={{
            width: 54,
            height: 54,
            margin: '0 auto 1rem',
            borderRadius: '14px',
            background: 'rgba(165, 109, 226, 0.2)',
            display: 'grid',
            placeItems: 'center',
            color: 'var(--ev-light-lilac)',
          }}
        >
          <Icon size={26} />
        </div>
      )}
      <h3>{title}</h3>
      <p style={{ color: 'var(--ev-light-lilac)', maxWidth: 460, margin: '0 auto 1.25rem' }}>
        {description}
      </p>
      {action}
    </div>
  );
}
