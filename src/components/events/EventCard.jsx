import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Ticket, Users } from 'lucide-react';
import { formatCurrency, formatDateTime, formatTimeUntil } from '../../utils/formatters.js';
import { Badge } from '../common/Badge.jsx';

export function EventCard({ event }) {
  const soldOut = event.availableTickets <= 0;

  return (
    <article className="card card-interactive event-card">
      <div className="event-card-media">
        <img src={event.imageUrl} alt={event.title} loading="lazy" />
        <div className="event-card-overlay">
          <Badge variant="primary">{event.category}</Badge>
          <Badge variant={soldOut ? 'outline' : 'light'}>
            {soldOut ? 'Sold Out' : formatTimeUntil(event.startDate)}
          </Badge>
        </div>
      </div>

      <div className="event-card-body">
        <div>
          <h3 style={{ fontSize: '1.15rem', marginBottom: '0.35rem' }}>{event.title}</h3>
          <p
            style={{
              color: 'var(--ev-light-lilac)',
              fontSize: '0.88rem',
              margin: 0,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {event.description}
          </p>
        </div>

        <div className="event-meta-list">
          <div className="event-meta-item">
            <Calendar size={14} color="#A56DE2" />
            <span>{formatDateTime(event.startDate)}</span>
          </div>
          <div className="event-meta-item">
            <MapPin size={14} color="#A56DE2" />
            <span>
              {event.venue} &bull; {event.location}
            </span>
          </div>
          <div className="event-meta-item">
            <Users size={14} color="#A56DE2" />
            <span>
              {event.availableTickets} of {event.totalCapacity} seats left
            </span>
          </div>
        </div>

        <div className="event-card-footer">
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--ev-light-lilac)', display: 'block' }}>
              Starting from
            </span>
            <strong style={{ fontSize: '1.15rem', color: 'var(--ev-pale-lavender)' }}>
              {event.minPrice === 0 ? 'Free' : formatCurrency(event.minPrice)}
            </strong>
          </div>
          <Link to={`/events/${event.id}`} className="btn btn-primary btn-sm">
            <Ticket size={15} /> View & Book
          </Link>
        </div>
      </div>
    </article>
  );
}
