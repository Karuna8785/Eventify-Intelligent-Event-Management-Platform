import React from 'react';
import { Calendar, Download, MapPin, ShieldCheck, XCircle } from 'lucide-react';
import { bookingApi } from '../../services/bookingApi.js';
import { formatCurrency, formatDateTime, getRefundPolicyPreview } from '../../utils/formatters.js';
import { Badge } from '../common/Badge.jsx';
import { Button } from '../common/Button.jsx';

export function DigitalTicketCard({ booking, onCancel }) {
  const isCancellable = booking.status === 'confirmed';
  const refundPreview = getRefundPolicyPreview(booking.eventStartDate, booking.totalAmount);

  return (
    <article className="ticket-pass">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <Badge variant={booking.status === 'checked_in' ? 'light' : 'primary'}>
            {booking.status.replace('_', ' ')}
          </Badge>
          <Badge variant="soft">
            {booking.tierName} &times; {booking.quantity}
          </Badge>
          <span style={{ fontSize: '0.82rem', color: 'var(--ev-light-lilac)' }}>
            Booked {formatDateTime(booking.createdAt)}
          </span>
        </div>

        <h3 style={{ margin: 0, fontSize: '1.3rem' }}>{booking.eventTitle}</h3>

        <div className="event-meta-list">
          <div className="event-meta-item">
            <Calendar size={15} color="#A56DE2" />
            <span>{formatDateTime(booking.eventStartDate)}</span>
          </div>
          <div className="event-meta-item">
            <MapPin size={15} color="#A56DE2" />
            <span>{booking.eventVenue}</span>
          </div>
          <div className="event-meta-item">
            <ShieldCheck size={15} color="#A56DE2" />
            <span>
              Total Paid: <strong>{formatCurrency(booking.totalAmount)}</strong>
              {booking.refundAmount > 0 && ` (Refunded: ${formatCurrency(booking.refundAmount)})`}
            </span>
          </div>
        </div>

        {isCancellable && (
          <div style={{ fontSize: '0.8rem', color: 'var(--ev-light-lilac)' }}>
            Cancellation Policy: {refundPreview.label}
          </div>
        )}

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: 'auto' }}>
          {booking.status !== 'cancelled' && booking.status !== 'refunded' && (
            <a
              href={bookingApi.getTicketPassDownloadUrl(booking.id)}
              className="btn btn-light btn-sm"
              target="_blank"
              rel="noreferrer"
            >
              <Download size={14} /> Download Digital Pass
            </a>
          )}
          {isCancellable && onCancel && (
            <Button variant="danger" size="sm" onClick={() => onCancel(booking, refundPreview)}>
              <XCircle size={14} /> Cancel Ticket
            </Button>
          )}
        </div>
      </div>

      <div className="qr-frame">
        {booking.qrDataUrl ? (
          <img src={booking.qrDataUrl} alt={`QR code for ${booking.ticketCode}`} />
        ) : (
          <div style={{ padding: '2rem', color: '#24103D' }}>QR Unavailable</div>
        )}
        <div className="qr-code-text">{booking.ticketCode}</div>
        <div style={{ fontSize: '0.72rem', color: '#4B1E7A', marginTop: 2 }}>
          HMAC Verified Pass
        </div>
      </div>
    </article>
  );
}
