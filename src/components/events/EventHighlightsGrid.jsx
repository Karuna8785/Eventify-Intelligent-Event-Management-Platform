import React from 'react';
import { Check } from 'lucide-react';

export function EventHighlightsGrid({ tags = [] }) {
  if (!tags || tags.length === 0) return null;

  return (
    <div className="card">
      <h3 style={{ marginBottom: '0.75rem', fontSize: '1.05rem' }}>Event Highlights</h3>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
        {tags.map((tag) => (
          <span
            key={tag}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              padding: '0.4rem 0.85rem',
              borderRadius: 'var(--radius-full)',
              background: 'rgba(112, 56, 165, 0.35)',
              border: '1px solid var(--border-strong)',
              fontSize: '0.84rem',
              color: 'var(--ev-pale-lavender)',
            }}
          >
            <Check size={13} color="#D6B6F5" /> {tag}
          </span>
        ))}
      </div>
    </div>
  );
}
