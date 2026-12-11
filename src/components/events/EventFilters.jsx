import React from 'react';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { Button } from '../common/Button.jsx';

export function EventFilters({ filters, categories, onChange, onReset }) {
  const handleField = (field) => (e) => {
    onChange({ ...filters, [field]: e.target.value, page: 1 });
  };

  return (
    <section className="card" style={{ marginBottom: 'var(--space-6)' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 'var(--space-4)',
          flexWrap: 'wrap',
          gap: '0.75rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <SlidersHorizontal size={18} color="#A56DE2" />
          <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Filter & Discover Events</h3>
        </div>
        <Button variant="ghost" size="sm" onClick={onReset}>
          <RotateCcw size={14} /> Reset Filters
        </Button>
      </div>

      <div className="form-grid">
        <div className="form-row">
          <div className="form-group">
            <label className="form-label" htmlFor="filter-q">
              Search Keyword
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="filter-q"
                className="form-input"
                placeholder="Search title, venue, tag, or description..."
                value={filters.q}
                onChange={handleField('q')}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="filter-location">
              Location / City
            </label>
            <input
              id="filter-location"
              className="form-input"
              placeholder="e.g., San Francisco, New York, Austin"
              value={filters.location}
              onChange={handleField('location')}
            />
          </div>
        </div>

        <div className="grid-4">
          <div className="form-group">
            <label className="form-label" htmlFor="filter-category">
              Category
            </label>
            <select
              id="filter-category"
              className="form-select"
              value={filters.category}
              onChange={handleField('category')}
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="filter-dateFrom">
              From Date
            </label>
            <input
              id="filter-dateFrom"
              type="date"
              className="form-input"
              value={filters.dateFrom}
              onChange={handleField('dateFrom')}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="filter-maxPrice">
              Max Price ($)
            </label>
            <input
              id="filter-maxPrice"
              type="number"
              min="0"
              className="form-input"
              placeholder="Any price"
              value={filters.maxPrice}
              onChange={handleField('maxPrice')}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="filter-sort">
              Sort By
            </label>
            <select
              id="filter-sort"
              className="form-select"
              value={filters.sort}
              onChange={handleField('sort')}
            >
              <option value="date_asc">Upcoming Soonest</option>
              <option value="popular">Most Popular</option>
              <option value="price_asc">Lowest Price</option>
              <option value="price_desc">Highest Price</option>
              <option value="date_desc">Latest Date</option>
            </select>
          </div>
        </div>
      </div>
    </section>
  );
}
