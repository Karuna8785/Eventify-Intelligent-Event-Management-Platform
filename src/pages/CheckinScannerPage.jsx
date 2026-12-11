import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, QrCode, ScanLine, ShieldAlert } from 'lucide-react';
import { Badge } from '../components/common/Badge.jsx';
import { Button } from '../components/common/Button.jsx';
import { Sidebar } from '../components/layout/Sidebar.jsx';
import { CheckinStatsBar } from '../components/checkin/CheckinStatsBar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { checkinApi } from '../services/checkinApi.js';
import { eventApi } from '../services/eventApi.js';
import { formatDateTime } from '../utils/formatters.js';

export function CheckinScannerPage() {
  const { user, isAdmin } = useAuth();
  const { addToast } = useToast();

  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState('all');
  const [qrInput, setQrInput] = useState('');
  const [validating, setValidating] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [logs, setLogs] = useState([]);

  const loadLogs = useCallback(() => {
    checkinApi
      .logs(selectedEventId)
      .then((data) => setLogs(data.logs || []))
      .catch(() => {});
  }, [selectedEventId]);

  useEffect(() => {
    eventApi
      .list(isAdmin ? { limit: 50 } : { organizerId: user?.id, limit: 50 })
      .then((data) => setEvents(data.events || []))
      .catch(() => {});
  }, [isAdmin, user?.id]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const handleValidate = async (e) => {
    e.preventDefault();
    if (!qrInput.trim()) return;
    setValidating(true);
    try {
      const res = await checkinApi.validate({
        qrInput: qrInput.trim(),
        eventId: selectedEventId,
      });
      setLastResult(res);
      addToast(res.message, res.valid ? 'Check-In Approved' : 'Entry Blocked');
      if (res.valid) setQrInput('');
      loadLogs();
    } catch (err) {
      addToast(err.message, 'Validation Error');
    } finally {
      setValidating(false);
    }
  };

  return (
    <div className="container workspace-layout">
      <Sidebar />
      <div>
        <div className="page-header">
          <div>
            <h1 className="page-title">QR Check-In &amp; Validation</h1>
            <p className="page-subtitle">
              Verify HMAC-signed QR payloads or ticket codes and prevent duplicate entry
            </p>
          </div>
        </div>

        <CheckinStatsBar logs={logs} />

        <div className="grid-2" style={{ marginBottom: 'var(--space-6)', alignItems: 'start' }}>
          <form className="card form-grid" onSubmit={handleValidate}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <ScanLine size={20} color="#A56DE2" />
              <h3 style={{ margin: 0 }}>Validate Ticket</h3>
            </div>

            <div className="form-group">
              <label className="form-label">Filter / Lock to Event</label>
              <select
                className="form-select"
                value={selectedEventId}
                onChange={(e) => setSelectedEventId(e.target.value)}
              >
                <option value="all">Any of My Events</option>
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Ticket Code or Raw QR Payload</label>
              <textarea
                rows={3}
                className="form-textarea"
                placeholder="Enter ticket code (e.g. EVT-FS2026) or paste scanned QR JSON..."
                value={qrInput}
                onChange={(e) => setQrInput(e.target.value)}
              />
              <span className="form-hint">
                Try sample codes: <code>EVT-FS2026</code> (valid), <code>EVT-FS2027</code> (already checked in).
              </span>
            </div>

            <Button type="submit" size="lg" disabled={validating || !qrInput.trim()}>
              <QrCode size={17} /> {validating ? 'Validating...' : 'Validate & Check In'}
            </Button>
          </form>

          <div className="card">
            <h3 style={{ marginBottom: 'var(--space-4)' }}>Live Verification Result</h3>
            {!lastResult ? (
              <div className="scanner-box">
                <QrCode size={42} color="#A56DE2" style={{ margin: '0 auto 0.75rem' }} />
                <p style={{ color: 'var(--ev-light-lilac)', margin: 0 }}>
                  Scan or enter a ticket code to verify authenticity and check-in status.
                </p>
              </div>
            ) : (
              <div className={`checkin-banner ${lastResult.valid ? 'valid' : 'invalid'}`}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem' }}>
                  {lastResult.valid ? (
                    <CheckCircle2 size={22} color="#F3E8FF" />
                  ) : (
                    <ShieldAlert size={22} color="#D6B6F5" />
                  )}
                  <Badge variant={lastResult.valid ? 'light' : 'outline'}>{lastResult.result}</Badge>
                </div>
                <p style={{ fontWeight: 600, fontSize: '1.05rem', marginBottom: '0.5rem' }}>
                  {lastResult.message}
                </p>
                {lastResult.booking && (
                  <div style={{ fontSize: '0.86rem', color: 'var(--ev-light-lilac)' }}>
                    Attendee: <strong>{lastResult.booking.attendeeName}</strong> &bull; Tier:{' '}
                    {lastResult.booking.tierName} ({lastResult.booking.quantity}x)
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 'var(--space-4)' }}>Recent Check-In Audit Log</h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Ticket Code</th>
                  <th>Attendee</th>
                  <th>Result</th>
                  <th>Message</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td>
                      <code>{log.ticketCode}</code>
                    </td>
                    <td>{log.attendeeName || '—'}</td>
                    <td>
                      <Badge variant={log.result === 'valid' ? 'primary' : 'outline'}>
                        {log.result}
                      </Badge>
                    </td>
                    <td>{log.message}</td>
                    <td>{formatDateTime(log.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
