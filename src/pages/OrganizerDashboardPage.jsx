import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, Calendar, DollarSign, QrCode, ShieldAlert, Ticket, Users } from 'lucide-react';
import { KpiCard } from '../components/analytics/KpiCard.jsx';
import { RevenueChart } from '../components/analytics/RevenueChart.jsx';
import { OrganizerInsightsPanel } from '../components/analytics/OrganizerInsightsPanel.jsx';
import { Badge } from '../components/common/Badge.jsx';
import { LoadingSpinner } from '../components/common/LoadingSpinner.jsx';
import { Sidebar } from '../components/layout/Sidebar.jsx';
import { analyticsApi } from '../services/analyticsApi.js';
import { formatCurrency } from '../utils/formatters.js';

export function OrganizerDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsApi
      .dashboard()
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container workspace-layout">
      <Sidebar />
      <div>
        <div className="page-header">
          <div>
            <h1 className="page-title">Organizer Dashboard</h1>
            <p className="page-subtitle">Real-time bookings, revenue, attendance, and event performance</p>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <Link to="/organizer/events" className="btn btn-primary btn-sm">
              Manage Events
            </Link>
            <Link to="/organizer/checkin" className="btn btn-secondary btn-sm">
              <QrCode size={15} /> Launch Scanner
            </Link>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Aggregating organizer metrics..." />
        ) : !data ? null : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
            <div className="grid-4">
              <KpiCard
                label="Total Revenue"
                value={formatCurrency(data.summary.totalRevenue)}
                hint={`${data.summary.totalBookings} confirmed bookings`}
                icon={DollarSign}
              />
              <KpiCard
                label="Tickets Sold"
                value={data.summary.totalTicketsSold}
                hint={`${data.summary.availableTickets} remaining (${data.summary.sellThroughRate}% sold)`}
                icon={Ticket}
              />
              <KpiCard
                label="Attendance Rate"
                value={`${data.summary.attendanceRate}%`}
                hint={`${data.summary.totalCheckedInTickets} checked in`}
                icon={Users}
              />
              <KpiCard
                label="Duplicate Scans Blocked"
                value={data.summary.duplicateScansBlocked}
                hint={`${data.summary.publishedEvents} active events`}
                icon={ShieldAlert}
              />
            </div>

            <OrganizerInsightsPanel summary={data.summary} comparisons={data.eventComparisons} />

            <div className="grid-2">
              <RevenueChart
                title="Revenue by Ticket Category"
                items={(data.revenueByTier || []).map((t) => ({
                  label: t.category.toUpperCase(),
                  revenue: t.revenue,
                }))}
              />
              <RevenueChart
                title="Revenue by Event"
                items={(data.eventComparisons || []).map((ev) => ({
                  label: ev.title.slice(0, 24) + (ev.title.length > 24 ? '…' : ''),
                  revenue: ev.revenue,
                }))}
              />
            </div>

            <div className="card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 'var(--space-4)',
                }}
              >
                <h3 style={{ margin: 0 }}>Event Performance Breakdown</h3>
                <Link to="/organizer/reports" className="btn btn-secondary btn-sm">
                  <BarChart3 size={14} /> Full Reports &amp; Exports
                </Link>
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Event</th>
                      <th>Status</th>
                      <th>Sold / Cap</th>
                      <th>Checked In</th>
                      <th>Attendance</th>
                      <th>Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.eventComparisons.map((ev) => (
                      <tr key={ev.eventId}>
                        <td>
                          <strong>{ev.title}</strong>
                          <div style={{ fontSize: '0.78rem', color: 'var(--ev-light-lilac)' }}>
                            {ev.category}
                          </div>
                        </td>
                        <td>
                          <Badge variant={ev.status === 'published' ? 'primary' : 'outline'}>
                            {ev.status}
                          </Badge>
                        </td>
                        <td>
                          {ev.ticketsSold} / {ev.capacity}
                        </td>
                        <td>{ev.checkedInCount}</td>
                        <td>{ev.attendancePercent}%</td>
                        <td>
                          <strong>{formatCurrency(ev.revenue)}</strong>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
