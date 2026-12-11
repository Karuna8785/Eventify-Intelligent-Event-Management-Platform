import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { validateEventForm } from '../../utils/validators.js';
import { Button } from '../common/Button.jsx';

const CATEGORIES = [
  'Technology',
  'Music & Concerts',
  'Business & Networking',
  'Workshops & Training',
  'Arts & Culture',
  'Sports & Fitness',
  'Food & Drink',
  'Community & Charity',
];

function toLocalDateTimeInput(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function EventForm({ initialEvent = null, onSubmit, onCancel, submitting = false }) {
  const [values, setValues] = useState({
    title: initialEvent?.title || '',
    description: initialEvent?.description || '',
    category: initialEvent?.category || CATEGORIES[0],
    venue: initialEvent?.venue || '',
    location: initialEvent?.location || '',
    startDate: toLocalDateTimeInput(initialEvent?.startDate),
    endDate: toLocalDateTimeInput(initialEvent?.endDate),
    imageUrl: initialEvent?.imageUrl || '',
    status: initialEvent?.status || 'published',
    tagsText: (initialEvent?.tags || []).join(', '),
    ticketTiers: initialEvent?.ticketTiers?.length
      ? initialEvent.ticketTiers
      : [
          {
            id: 'tier-general',
            name: 'General Admission',
            category: 'general',
            price: 35,
            capacity: 150,
            description: 'Standard event access',
          },
          {
            id: 'tier-premium',
            name: 'Premium Pass',
            category: 'premium',
            price: 95,
            capacity: 50,
            description: 'VIP seating and speaker lounge access',
          },
        ],
  });

  const [errors, setErrors] = useState({});

  const updateTier = (index, field, val) => {
    setValues((prev) => ({
      ...prev,
      ticketTiers: prev.ticketTiers.map((t, i) => (i === index ? { ...t, [field]: val } : t)),
    }));
  };

  const addTier = () => {
    setValues((prev) => ({
      ...prev,
      ticketTiers: [
        ...prev.ticketTiers,
        {
          id: `tier-${Date.now()}`,
          name: 'VIP Experience',
          category: 'vip',
          price: 150,
          capacity: 30,
          description: 'All-access VIP privileges',
        },
      ],
    }));
  };

  const removeTier = (index) => {
    if (values.ticketTiers.length <= 1) return;
    setValues((prev) => ({
      ...prev,
      ticketTiers: prev.ticketTiers.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = validateEventForm(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});

    const payload = {
      ...values,
      tags: values.tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      ticketTiers: values.ticketTiers.map((t) => ({
        ...t,
        price: Number(t.price) || 0,
        capacity: Math.max(1, Number(t.capacity) || 1),
      })),
    };
    onSubmit(payload);
  };

  return (
    <form className="form-grid" onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="form-label">Event Title</label>
        <input
          className="form-input"
          value={values.title}
          onChange={(e) => setValues({ ...values, title: e.target.value })}
          placeholder="e.g., Cloud Native Builders Conference 2026"
        />
        {errors.title && <span className="form-error">{errors.title}</span>}
      </div>

      <div className="form-group">
        <label className="form-label">Description</label>
        <textarea
          rows={3}
          className="form-textarea"
          value={values.description}
          onChange={(e) => setValues({ ...values, description: e.target.value })}
          placeholder="Describe speakers, agenda, highlights, and what attendees will experience..."
        />
        {errors.description && <span className="form-error">{errors.description}</span>}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Category</label>
          <select
            className="form-select"
            value={values.category}
            onChange={(e) => setValues({ ...values, category: e.target.value })}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Publish Status</label>
          <select
            className="form-select"
            value={values.status}
            onChange={(e) => setValues({ ...values, status: e.target.value })}
          >
            <option value="published">Published (Live)</option>
            <option value="draft">Draft (Hidden)</option>
          </select>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Venue Name</label>
          <input
            className="form-input"
            value={values.venue}
            onChange={(e) => setValues({ ...values, venue: e.target.value })}
            placeholder="e.g., Grand Civic Auditorium"
          />
          {errors.venue && <span className="form-error">{errors.venue}</span>}
        </div>

        <div className="form-group">
          <label className="form-label">City / Location</label>
          <input
            className="form-input"
            value={values.location}
            onChange={(e) => setValues({ ...values, location: e.target.value })}
            placeholder="e.g., San Francisco, CA"
          />
          {errors.location && <span className="form-error">{errors.location}</span>}
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Start Date & Time</label>
          <input
            type="datetime-local"
            className="form-input"
            value={values.startDate}
            onChange={(e) => setValues({ ...values, startDate: e.target.value })}
          />
          {errors.startDate && <span className="form-error">{errors.startDate}</span>}
        </div>

        <div className="form-group">
          <label className="form-label">End Date & Time</label>
          <input
            type="datetime-local"
            className="form-input"
            value={values.endDate}
            onChange={(e) => setValues({ ...values, endDate: e.target.value })}
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Banner Image URL</label>
          <input
            className="form-input"
            value={values.imageUrl}
            onChange={(e) => setValues({ ...values, imageUrl: e.target.value })}
            placeholder="https://images.unsplash.com/..."
          />
        </div>

        <div className="form-group">
          <label className="form-label">Tags (comma separated)</label>
          <input
            className="form-input"
            value={values.tagsText}
            onChange={(e) => setValues({ ...values, tagsText: e.target.value })}
            placeholder="AI, Networking, Live"
          />
        </div>
      </div>

      <div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '0.75rem',
          }}
        >
          <h4 style={{ margin: 0 }}>Ticket Categories & Capacity</h4>
          <Button variant="secondary" size="sm" onClick={addTier}>
            <Plus size={14} /> Add Tier
          </Button>
        </div>

        <div className="form-grid">
          {values.ticketTiers.map((tier, idx) => (
            <div
              key={tier.id || idx}
              style={{
                padding: '0.9rem',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-subtle)',
                background: 'rgba(36, 16, 61, 0.5)',
              }}
            >
              <div className="grid-4" style={{ alignItems: 'end' }}>
                <div className="form-group">
                  <label className="form-label">Tier Name</label>
                  <input
                    className="form-input"
                    value={tier.name}
                    onChange={(e) => updateTier(idx, 'name', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-select"
                    value={tier.category}
                    onChange={(e) => updateTier(idx, 'category', e.target.value)}
                  >
                    <option value="general">General</option>
                    <option value="premium">Premium</option>
                    <option value="vip">VIP</option>
                    <option value="early_bird">Early Bird</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Price ($)</label>
                  <input
                    type="number"
                    min="0"
                    className="form-input"
                    value={tier.price}
                    onChange={(e) => updateTier(idx, 'price', e.target.value)}
                  />
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'end' }}>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Capacity</label>
                    <input
                      type="number"
                      min="1"
                      className="form-input"
                      value={tier.capacity}
                      onChange={(e) => updateTier(idx, 'capacity', e.target.value)}
                    />
                  </div>
                  {values.ticketTiers.length > 1 && (
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => removeTier(idx)}
                      aria-label="Remove tier"
                    >
                      <Trash2 size={14} />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
        {onCancel && (
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Saving...' : initialEvent ? 'Update Event' : 'Create Event'}
        </Button>
      </div>
    </form>
  );
}
