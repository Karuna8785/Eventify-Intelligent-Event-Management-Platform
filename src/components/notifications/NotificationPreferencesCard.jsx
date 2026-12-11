import React, { useState } from 'react';
import { BellRing } from 'lucide-react';
import { useToast } from '../../context/ToastContext.jsx';
import { Button } from '../common/Button.jsx';

export function NotificationPreferencesCard() {
  const { addToast } = useToast();
  const [prefs, setPrefs] = useState({
    bookingConfirmations: true,
    eventReminders: true,
    cancellationAlerts: true,
    organizerAnnouncements: true,
  });

  const toggle = (key) => {
    setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = () => {
    addToast('Notification channel preferences saved.', 'Preferences Updated');
  };

  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.9rem' }}>
        <BellRing size={18} color="#A56DE2" />
        <h3 style={{ margin: 0 }}>Alert Preferences</h3>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1rem' }}>
        {[
          ['bookingConfirmations', 'Booking Confirmations & QR Pass Delivery'],
          ['eventReminders', '24-Hour Event Reminders'],
          ['cancellationAlerts', 'Cancellation & Refund Alerts'],
          ['organizerAnnouncements', 'Organizer Broadcast Announcements'],
        ].map(([key, label]) => (
          <label
            key={key}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
              padding: '0.6rem 0.8rem',
              borderRadius: 'var(--radius-sm)',
              background: 'rgba(36, 16, 61, 0.45)',
              cursor: 'pointer',
            }}
          >
            <span style={{ fontSize: '0.88rem', color: 'var(--ev-light-lilac)' }}>{label}</span>
            <input
              type="checkbox"
              checked={prefs[key]}
              onChange={() => toggle(key)}
            />
          </label>
        ))}
      </div>

      <Button variant="secondary" size="sm" onClick={handleSave}>
        Save Preferences
      </Button>
    </div>
  );
}
