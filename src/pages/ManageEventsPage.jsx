import React, { useCallback, useEffect, useState } from 'react';
import { CalendarPlus, Edit3, Eye, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../components/common/Badge.jsx';
import { Button } from '../components/common/Button.jsx';
import { LoadingSpinner } from '../components/common/LoadingSpinner.jsx';
import { Modal } from '../components/common/Modal.jsx';
import { EventForm } from '../components/events/EventForm.jsx';
import { Sidebar } from '../components/layout/Sidebar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { eventApi } from '../services/eventApi.js';
import { formatCurrency, formatDateTime } from '../utils/formatters.js';

export function ManageEventsPage() {
  const { user, isAdmin } = useAuth();
  const { addToast } = useToast();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadEvents = useCallback(() => {
    setLoading(true);
    eventApi
      .list(isAdmin ? { limit: 50 } : { organizerId: user?.id, limit: 50 })
      .then((data) => setEvents(data.events || []))
      .catch((err) => addToast(err.message, 'Error loading events'))
      .finally(() => setLoading(false));
  }, [isAdmin, user?.id, addToast]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const handleSave = async (payload) => {
    setSubmitting(true);
    try {
      if (editingEvent) {
        await eventApi.update(editingEvent.id, payload);
        addToast('Event updated successfully.', 'Event Saved');
      } else {
        await eventApi.create(payload);
        addToast('New event created and published!', 'Event Created');
      }
      setModalOpen(false);
      setEditingEvent(null);
      loadEvents();
    } catch (err) {
      addToast(err.message, 'Save Failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelEvent = async (ev) => {
    if (!window.confirm(`Cancel "${ev.title}" and notify all booked attendees?`)) return;
    try {
      await eventApi.cancel(ev.id, 'Cancelled by organizer');
      addToast('Event cancelled and attendees notified.', 'Event Cancelled');
      loadEvents();
    } catch (err) {
      addToast(err.message, 'Cancel Failed');
    }
  };

  return (
    <div className="container workspace-layout">
      <Sidebar />
      <div>
        <div className="page-header">
          <div>
            <h1 className="page-title">Event Creation &amp; Management</h1>
            <p className="page-subtitle">Create events, configure ticket tiers, and track capacity</p>
          </div>
          <Button
            onClick={() => {
              setEditingEvent(null);
              setModalOpen(true);
            }}
          >
            <CalendarPlus size={16} /> Create New Event
          </Button>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading your events..." />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Schedule</th>
                  <th>Status</th>
                  <th>Tickets Sold</th>
                  <th>Price Range</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {events.map((ev) => (
                  <tr key={ev.id}>
                    <td>
                      <strong>{ev.title}</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--ev-light-lilac)' }}>
                        {ev.venue} &bull; {ev.location}
                      </div>
                    </td>
                    <td>{formatDateTime(ev.startDate)}</td>
                    <td>
                      <Badge variant={ev.status === 'published' ? 'primary' : 'outline'}>
                        {ev.status}
                      </Badge>
                    </td>
                    <td>
                      {ev.totalSold} / {ev.totalCapacity}
                    </td>
                    <td>
                      {formatCurrency(ev.minPrice)} – {formatCurrency(ev.maxPrice)}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <Link to={`/events/${ev.id}`} className="btn btn-ghost btn-sm" title="View">
                          <Eye size={14} />
                        </Link>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setEditingEvent(ev);
                            setModalOpen(true);
                          }}
                        >
                          <Edit3 size={14} />
                        </Button>
                        {ev.status !== 'cancelled' && (
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleCancelEvent(ev)}
                          >
                            <XCircle size={14} />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingEvent(null);
        }}
        title={editingEvent ? `Edit: ${editingEvent.title}` : 'Create New Event'}
      >
        <EventForm
          initialEvent={editingEvent}
          submitting={submitting}
          onSubmit={handleSave}
          onCancel={() => {
            setModalOpen(false);
            setEditingEvent(null);
          }}
        />
      </Modal>
    </div>
  );
}
