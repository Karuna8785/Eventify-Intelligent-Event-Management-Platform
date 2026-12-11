import React from 'react';

const DEFAULT_CATEGORIES = [
  'all',
  'Technology',
  'Music & Concerts',
  'Business & Networking',
  'Workshops & Training',
  'Arts & Culture',
  'Sports & Fitness',
];

export function CategoryQuickPills({ selected = 'all', onSelect, categories = DEFAULT_CATEGORIES }) {
  return (
    <div className="category-pills-row" role="tablist" aria-label="Event categories">
      {categories.map((cat) => {
        const active = selected.toLowerCase() === cat.toLowerCase();
        return (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={active}
            className={`category-pill ${active ? 'active' : ''}`}
            onClick={() => onSelect(cat)}
          >
            {cat === 'all' ? 'All Events' : cat}
          </button>
        );
      })}
    </div>
  );
}
