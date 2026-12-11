import React from 'react';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Tickets' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'checked_in', label: 'Checked In' },
  { value: 'refunded', label: 'Refunded' },
  { value: 'cancelled', label: 'Cancelled' },
];

export function TicketFilterBar({ status, onChange }) {
  return (
    <div className="category-pills-row" role="tablist" aria-label="Filter tickets by status">
      {STATUS_OPTIONS.map((opt) => (
        <button
          key={opt.value}
          type="button"
          role="tab"
          aria-selected={status === opt.value}
          className={`category-pill ${status === opt.value ? 'active' : ''}`}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
