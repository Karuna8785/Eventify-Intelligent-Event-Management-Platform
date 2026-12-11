import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, CheckCircle2, Clock, MapPin, ShieldCheck, Ticket, User } from 'lucide-react';
import { Badge } from '../components/common/Badge.jsx';
import { Button } from '../components/common/Button.jsx';
import { LoadingSpinner } from '../components/common/LoadingSpinner.jsx';
import { EventScheduleTimeline } from '../components/events/EventScheduleTimeline.jsx';
import { VenueDetailsCard } from '../components/events/VenueDetailsCard.jsx';
import { EventHighlightsGrid } from '../components/events/EventHighlightsGrid.jsx';
import { BookingSummaryCard } from '../components/tickets/BookingSummaryCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { bookingApi } from '../services/bookingApi.js';
import { eventApi } from '../services/eventApi.js';
import { formatCurrency, formatDateTime } from '../utils/formatters.js';

export function EventDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToast } = useToast();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedTierId, setSelectedTierId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    eventApi
      .getById(id)
      .then((data) => {
        setEvent(data.event);
        if (data.event?.ticketTiers?.length > 0) {
          setSelectedTierId(data.event.ticketTiers[0].id);
        }
      })
      .catch((err) => {
        addToast(err.message, 'Unable to load event');
      })
      .finally(() => setLoading(false));
  }, [id, addToast]);

  if (loading) return <LoadingSpinner label="Loading event details..." />;
  if (!event) {
    return (
      <div className="container">
        <Link to="/explore" className="btn btn-secondary">
          <ArrowLeft size={16} /> Back to Explore
        </Link>
      </div>
    );
  }

  const selectedTier = event.ticketTiers.find((t) => t.id === selectedTierId) || event.ticketTiers[0];
  const totalAmount = selectedTier ? selectedTier.price * quantity : 0;

  const handleBook = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      addToast('Please sign in or create an account to book tickets', 'Authentication Required');
      navigate('/auth');
      return;
    }
    if (!selectedTier) return;

    setBookingLoading(true);
    try {
      const data = await bookingApi.create({
        eventId: event.id,
        tierId: selectedTier.id,
        quantity,
        attendeeNotes: notes,
      });
      addToast(
        `Ticket ${data.booking.ticketCode} confirmed! Your QR pass is ready.`,
        'Booking Confirmed'
      );
      navigate('/my-tickets');
    } catch (err) {
      addToast(err.message, 'Booking Failed');
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div className="container">
      <div style={{ marginBottom: 'var(--space-4)' }}>
        <Link to="/explore" className="btn btn-ghost btn-sm">
          <ArrowLeft size={15} /> Back to Events
        </Link>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <img
              src={event.imageUrl}
              alt={event.title}
              style={{ width: '100%', height: 320, objectFit: 'cover' }}
            />
            <div style={{ padding: 'var(--space-6)' }}>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                <Badge variant="primary">{event.category}</Badge>
                <Badge variant="soft">{event.status}</Badge>
                {(event.tags || []).map((tag) => (
                  <Badge key={tag} variant="outline">
                    #{tag}
                  </Badge>
                ))}
              </div>
              <h1 style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>{event.title}</h1>
              <p style={{ color: 'var(--ev-light-lilac)', lineHeight: 1.7 }}>{event.description}</p>

              <div className="event-meta-list" style={{ marginTop: '1.25rem' }}>
                <div className="event-meta-item">
                  <Calendar size={16} color="#A56DE2" />
                  <span>
                    <strong>Starts:</strong> {formatDateTime(event.startDate)}
                  </span>
                </div>
                <div className="event-meta-item">
                  <Clock size={16} color="#A56DE2" />
                  <span>
                    <strong>Ends:</strong> {formatDateTime(event.endDate)}
                  </span>
                </div>
                <div className="event-meta-item">
                  <MapPin size={16} color="#A56DE2" />
                  <span>
                    <strong>Venue:</strong> {event.venue}, {event.location}
                  </span>
                </div>
                <div className="event-meta-item">
                  <User size={16} color="#A56DE2" />
                  <span>
                    <strong>Organizer:</strong> {event.organizerName}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <EventScheduleTimeline schedule={event.schedule} />
          <EventHighlightsGrid tags={event.tags} />
          <VenueDetailsCard event={event} />
        </div>

        <aside className="card" style={{ position: 'sticky', top: 96 }}>
          <h2 style={{ fontSize: '1.35rem', marginBottom: '0.35rem' }}>Select Tickets</h2>
          <p style={{ color: 'var(--ev-light-lilac)', fontSize: '0.88rem' }}>
            Instant QR ticket delivery &bull; 100% refund up to 48h before event
          </p>

          <form className="form-grid" onSubmit={handleBook}>
            {event.ticketTiers.map((tier) => {
              const isSelected = tier.id === selectedTier?.id;
              const soldOut = tier.available <= 0;
              return (
                <label
                  key={tier.id}
                  style={{
                    display: 'block',
                    padding: '1rem',
                    borderRadius: 'var(--radius-md)',
                    border: `2px solid ${isSelected ? 'var(--ev-light-lilac)' : 'var(--border-subtle)'}`,
                    background: isSelected ? 'rgba(165, 109, 226, 0.2)' : 'rgba(36, 16, 61, 0.5)',
                    cursor: soldOut ? 'not-allowed' : 'pointer',
                    opacity: soldOut ? 0.55 : 1,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <input
                        type="radio"
                        name="tier"
                        value={tier.id}
                        disabled={soldOut}
                        checked={isSelected}
                        onChange={() => setSelectedTierId(tier.id)}
                      />
                      <strong>{tier.name}</strong>
                    </div>
                    <strong style={{ fontSize: '1.1rem' }}>
                      {tier.price === 0 ? 'Free' : formatCurrency(tier.price)}
                    </strong>
                  </div>
                  <p style={{ fontSize: '0.83rem', color: 'var(--ev-light-lilac)', margin: '0.4rem 0 0.2rem' }}>
                    {tier.description}
                  </p>
                  <span style={{ fontSize: '0.78rem', color: 'var(--ev-soft-amethyst)' }}>
                    {soldOut ? 'Sold Out' : `${tier.available} of ${tier.capacity} remaining`}
                  </span>
                </label>
              );
            })}

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="ticket-qty">
                  Quantity
                </label>
                <select
                  id="ticket-qty"
                  className="form-select"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                >
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? 'Ticket' : 'Tickets'}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Total</label>
                <div
                  style={{
                    padding: '0.65rem 0.9rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(36, 16, 61, 0.72)',
                    fontWeight: 800,
                    fontSize: '1.1rem',
                  }}
                >
                  {formatCurrency(totalAmount)}
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="attendee-notes">
                Attendee Notes (Optional)
              </label>
              <input
                id="attendee-notes"
                className="form-input"
                placeholder="Dietary needs, accessibility request..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <BookingSummaryCard tier={selectedTier} quantity={quantity} />

            <Button
              type="submit"
              size="lg"
              disabled={bookingLoading || !selectedTier || selectedTier.available < quantity}
            >
              <Ticket size={18} />
              {bookingLoading ? 'Confirming Booking...' : `Confirm & Generate QR Pass`}
            </Button>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                fontSize: '0.8rem',
                color: 'var(--ev-light-lilac)',
              }}
            >
              <ShieldCheck size={15} color="#A56DE2" />
              <span>Unique HMAC-signed QR ticket generated immediately upon confirmation.</span>
            </div>
          </form>
        </aside>
      </div>
    </div>
  );
}
