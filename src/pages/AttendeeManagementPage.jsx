import React, { useEffect, useState } from 'react';
import { Search, Users } from 'lucide-react';
import { Badge } from '../components/common/Badge.jsx';
import { LoadingSpinner } from '../components/common/LoadingSpinner.jsx';
import { Sidebar } from '../components/layout/Sidebar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { bookingApi } from '../services/bookingApi.js';
import { eventApi } from '../services/eventApi.js';
import { formatCurrency, formatDateTime } from '../utils/formatters.js';

export function AttendeeManagementPage() {
  const { user, isAdmin } = useAuth();
  const [events, setEvents] = useState([]);
  const [attendees, setAttendees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ eventId: 'all', status: 'all', search: '' });

  useEffect(() => {
    eventApi
      .list(isAdmin ? { limit: 50 } : { organizerId: user?.id, limit: 50 })
      .then((data) => setEvents(data.events || []))
      .catch(() => {});
  }, [isAdmin, user?.id]);

  useEffect(() => {
    setLoading(true);
    bookingApi
      .listAttendees(filters)
      .then((data) => setAttendees(data.attendees || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filters]);

  return (
    <div className="container workspace-layout">
      <Sidebar />
      <div>
        <div className="page-header">
          <div>
            <h1 className="page-title">Attendee Management</h1>
            <p className="page-subtitle">
              View attendee lists, booking history, check-in status, and registration details
            </p>
          </div>
          <Badge variant="primary">
            <Users size={13} /> {attendees.length} Registrations
          </Badge>
        </div>

        <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
          <div className="grid-3">
            <div className="form-group">
              <label className="form-label">Filter by Event</label>
              <select
                className="form-select"
                value={filters.eventId}
                onChange={(e) => setFilters({ ...filters, eventId: e.target.value })}
              >
                <option value="all">All Events</option>
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Check-In Status</label>
              <select
                className="form-select"
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              >
                <option value="all">All Statuses</option>
                <option value="confirmed">Confirmed (Not Checked In)</option>
                <option value="checked_in">Checked In</option>
                <option value="cancelled">Cancelled</option>
                <option value="refunded">Refunded</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Search Attendee / Code</label>
              <input
                className="form-input"
                placeholder="Name, email, or EVT-..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              />
            </div>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading attendees..." />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Ticket</th>
                  <th>Attendee</th>
                  <th>Event</th>
                  <th>Category</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Checked In At</th>
                </tr>
              </thead>
              <tbody>
                {attendees.map((att) => (
                  <tr key={att.id}>
                    <td>
                      <code>{att.ticketCode}</code>
                    </td>
                    <td>
                      <strong>{att.attendeeName}</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--ev-light-lilac)' }}>
                        {att.attendeeEmail}
                      </div>
                    </td>
                    <td>{att.eventTitle}</td>
                    <td>
                      {att.tierName} &times; {att.quantity}
                    </td>
                    <td>{formatCurrency(att.totalAmount)}</td>
                    <td>
                      <Badge variant={att.status === 'checked_in' ? 'light' : 'primary'}>
                        {att.status.replace('_', ' ')}
                      </Badge>
                    </td>
                    <td>{att.checkedInAt ? formatDateTime(att.checkedInAt) : 'Pending'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
