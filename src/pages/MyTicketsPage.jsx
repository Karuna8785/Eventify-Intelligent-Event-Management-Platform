import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Ticket } from 'lucide-react';
import { Button } from '../components/common/Button.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { LoadingSpinner } from '../components/common/LoadingSpinner.jsx';
import { DigitalTicketCard } from '../components/tickets/DigitalTicketCard.jsx';
import { TicketFilterBar } from '../components/tickets/TicketFilterBar.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { bookingApi } from '../services/bookingApi.js';

export function MyTicketsPage() {
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  const loadBookings = useCallback(() => {
    setLoading(true);
    bookingApi
      .myBookings()
      .then((data) => setBookings(data.bookings || []))
      .catch((err) => addToast(err.message, 'Error loading tickets'))
      .finally(() => setLoading(false));
  }, [addToast]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleCancel = async (booking, refundPreview) => {
    const confirmed = window.confirm(
      `Cancel ticket ${booking.ticketCode} for "${booking.eventTitle}"?\nPolicy: ${refundPreview.label}`
    );
    if (!confirmed) return;

    try {
      await bookingApi.cancel(booking.id, 'Cancelled by attendee via My Tickets');
      addToast('Booking cancelled and capacity released.', 'Ticket Cancelled');
      loadBookings();
    } catch (err) {
      addToast(err.message, 'Cancellation Failed');
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Digital QR Tickets</h1>
          <p className="page-subtitle">
            Present your QR pass at the venue entrance or download an offline copy
          </p>
        </div>
        <Link to="/explore" className="btn btn-primary btn-sm">
          <Compass size={15} /> Book More Events
        </Link>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading your digital passes..." />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={Ticket}
          title="No tickets booked yet"
          description="Explore upcoming conferences, concerts, and workshops to book your first QR pass."
          action={
            <Link to="/explore" className="btn btn-primary">
              Browse Events
            </Link>
          }
        />
      ) : (
        <>
          <TicketFilterBar status={statusFilter} onChange={setStatusFilter} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
            {bookings
              .filter((b) => statusFilter === 'all' || b.status === statusFilter)
              .map((b) => (
                <DigitalTicketCard key={b.id} booking={b} onCancel={handleCancel} />
              ))}
          </div>
        </>
      )}
    </div>
  );
}
