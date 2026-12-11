import React, { useCallback, useEffect, useState } from 'react';
import { Bell, CheckCheck, Megaphone, Send } from 'lucide-react';
import { Badge } from '../components/common/Badge.jsx';
import { Button } from '../components/common/Button.jsx';
import { LoadingSpinner } from '../components/common/LoadingSpinner.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { eventApi } from '../services/eventApi.js';
import { notificationApi } from '../services/notificationApi.js';
import { formatDateTime } from '../utils/formatters.js';

export function NotificationsPage() {
  const { user, isOrganizer, isAdmin } = useAuth();
  const { addToast } = useToast();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [announcement, setAnnouncement] = useState({ eventId: '', title: '', message: '' });

  const loadData = useCallback(() => {
    setLoading(true);
    notificationApi
      .list(false)
      .then((data) => {
        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadData();
    if (isOrganizer) {
      eventApi
        .list(isAdmin ? { limit: 50 } : { organizerId: user?.id, limit: 50 })
        .then((data) => {
          const evs = data.events || [];
          setEvents(evs);
          if (evs.length > 0) {
            setAnnouncement((prev) => ({ ...prev, eventId: evs[0].id }));
          }
        })
        .catch(() => {});
    }
  }, [loadData, isOrganizer, isAdmin, user?.id]);

  const handleMarkAll = async () => {
    await notificationApi.markAllRead();
    addToast('All notifications marked as read.', 'Inbox Cleared');
    loadData();
  };

  const handleMarkOne = async (id) => {
    await notificationApi.markRead(id);
    loadData();
  };

  const handleBroadcast = async (e) => {
    e.preventDefault();
    try {
      const res = await notificationApi.sendAnnouncement(announcement);
      addToast(
        `Announcement sent to ${res.announcement.recipientCount} attendee(s).`,
        'Broadcast Sent'
      );
      setAnnouncement((prev) => ({ ...prev, title: '', message: '' }));
      loadData();
    } catch (err) {
      addToast(err.message, 'Broadcast Failed');
    }
  };

  const handleSendReminders = async () => {
    if (!announcement.eventId) return;
    try {
      const res = await notificationApi.sendReminders(announcement.eventId);
      addToast(`Event reminders delivered to ${res.sentCount} attendee(s).`, 'Reminders Sent');
    } catch (err) {
      addToast(err.message, 'Reminder Error');
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Notifications &amp; Communication</h1>
          <p className="page-subtitle">
            Booking confirmations, event reminders, cancellation alerts, and organizer announcements
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="secondary" size="sm" onClick={handleMarkAll}>
            <CheckCheck size={15} /> Mark All Read ({unreadCount})
          </Button>
        )}
      </div>

      <div className={isOrganizer ? 'grid-2' : ''} style={{ alignItems: 'start' }}>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <Bell size={18} color="#A56DE2" />
            <h3 style={{ margin: 0 }}>Your Activity Feed</h3>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading notifications..." />
          ) : notifications.length === 0 ? (
            <p style={{ color: 'var(--ev-light-lilac)', margin: 0 }}>No notifications yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {notifications.map((n) => (
                <div
                  key={n.id}
                  style={{
                    padding: '1rem',
                    borderRadius: 'var(--radius-md)',
                    border: `1px solid ${n.isRead ? 'var(--border-subtle)' : 'var(--ev-soft-amethyst)'}`,
                    background: n.isRead ? 'rgba(36, 16, 61, 0.4)' : 'rgba(112, 56, 165, 0.3)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: '0.5rem',
                      marginBottom: '0.35rem',
                    }}
                  >
                    <Badge variant={n.isRead ? 'outline' : 'primary'}>
                      {n.type.replace(/_/g, ' ')}
                    </Badge>
                    <span style={{ fontSize: '0.78rem', color: 'var(--ev-light-lilac)' }}>
                      {formatDateTime(n.createdAt)}
                    </span>
                  </div>
                  <strong style={{ display: 'block', marginBottom: '0.25rem' }}>{n.title}</strong>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ev-light-lilac)' }}>
                    {n.message}
                  </p>
                  {!n.isRead && (
                    <Button
                      variant="ghost"
                      size="sm"
                      style={{ marginTop: '0.5rem', paddingLeft: 0 }}
                      onClick={() => handleMarkOne(n.id)}
                    >
                      Mark as read
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {isOrganizer && (
          <form className="card form-grid" onSubmit={handleBroadcast}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Megaphone size={18} color="#A56DE2" />
              <h3 style={{ margin: 0 }}>Broadcast Organizer Announcement</h3>
            </div>

            <div className="form-group">
              <label className="form-label">Target Event</label>
              <select
                className="form-select"
                value={announcement.eventId}
                onChange={(e) => setAnnouncement({ ...announcement, eventId: e.target.value })}
              >
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Announcement Subject</label>
              <input
                className="form-input"
                required
                placeholder="e.g., Gate B opens 30 mins early!"
                value={announcement.title}
                onChange={(e) => setAnnouncement({ ...announcement, title: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Message to Attendees</label>
              <textarea
                rows={4}
                className="form-textarea"
                required
                placeholder="Share schedule updates, parking tips, or speaker news..."
                value={announcement.message}
                onChange={(e) => setAnnouncement({ ...announcement, message: e.target.value })}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <Button type="submit">
                <Send size={15} /> Send Announcement
              </Button>
              <Button type="button" variant="secondary" onClick={handleSendReminders}>
                Send Event Reminders
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
