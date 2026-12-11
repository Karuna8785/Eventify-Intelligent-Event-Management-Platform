import React, { useEffect, useState } from 'react';
import { Compass } from 'lucide-react';
import { Button } from '../components/common/Button.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { LoadingSpinner } from '../components/common/LoadingSpinner.jsx';
import { EventCard } from '../components/events/EventCard.jsx';
import { EventFilters } from '../components/events/EventFilters.jsx';
import { CategoryQuickPills } from '../components/events/CategoryQuickPills.jsx';
import { eventApi } from '../services/eventApi.js';

const INITIAL_FILTERS = {
  q: '',
  location: '',
  category: 'all',
  dateFrom: '',
  maxPrice: '',
  sort: 'date_asc',
  page: 1,
  limit: 9,
};

export function ExploreEventsPage() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    eventApi
      .list(filters)
      .then((data) => {
        if (!active) return;
        setEvents(data.events || []);
        setCategories(data.categories || []);
        setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [filters]);

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Discover Events</h1>
          <p className="page-subtitle">
            Showing {events.length} of {pagination.total} upcoming experiences
          </p>
        </div>
      </div>

      <CategoryQuickPills
        selected={filters.category}
        onSelect={(cat) => setFilters((f) => ({ ...f, category: cat, page: 1 }))}
      />

      <EventFilters
        filters={filters}
        categories={categories}
        onChange={setFilters}
        onReset={() => setFilters(INITIAL_FILTERS)}
      />

      {loading ? (
        <LoadingSpinner label="Searching events..." />
      ) : events.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="No matching events found"
          description="Try clearing your search filters or exploring a different city or category."
          action={
            <Button onClick={() => setFilters(INITIAL_FILTERS)}>Reset All Filters</Button>
          }
        />
      ) : (
        <>
          <div className="grid-3">
            {events.map((ev) => (
              <EventCard key={ev.id} event={ev} />
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="pagination">
              <Button
                variant="secondary"
                size="sm"
                disabled={pagination.page <= 1}
                onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
              >
                Previous
              </Button>
              <span style={{ color: 'var(--ev-light-lilac)', fontSize: '0.9rem' }}>
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
