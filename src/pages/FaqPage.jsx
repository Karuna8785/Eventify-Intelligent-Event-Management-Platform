import React, { useState } from 'react';
import { HelpCircle } from 'lucide-react';
import { EVENTIFY_FAQ_SECTIONS } from '../data/faqData.js';

export function FaqPage() {
  const [search, setSearch] = useState('');

  const filtered = EVENTIFY_FAQ_SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter(
      (item) =>
        item.q.toLowerCase().includes(search.toLowerCase()) ||
        item.a.toLowerCase().includes(search.toLowerCase())
    ),
  })).filter((s) => s.items.length > 0);

  return (
    <div className="container" style={{ maxWidth: 880 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Help Center &amp; FAQ</h1>
          <p className="page-subtitle">
            Answers about QR ticketing, check-in validation, refunds, and organizer analytics
          </p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="form-group">
          <label className="form-label" htmlFor="faq-search">
            Search Help Topics
          </label>
          <input
            id="faq-search"
            className="form-input"
            placeholder="Search QR, refund, organizer, CSV..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        {filtered.map((section) => (
          <section className="card" key={section.category}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <HelpCircle size={18} color="#A56DE2" />
              <h2 style={{ margin: 0, fontSize: '1.2rem' }}>{section.category}</h2>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {section.items.map((item) => (
                <div
                  key={item.q}
                  style={{
                    padding: '0.95rem',
                    borderRadius: 'var(--radius-md)',
                    background: 'rgba(36, 16, 61, 0.5)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <strong style={{ display: 'block', marginBottom: '0.35rem' }}>{item.q}</strong>
                  <p style={{ margin: 0, color: 'var(--ev-light-lilac)', fontSize: '0.9rem' }}>
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
