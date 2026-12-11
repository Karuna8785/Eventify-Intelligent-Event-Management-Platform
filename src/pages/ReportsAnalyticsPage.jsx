import React, { useEffect, useState } from 'react';
import { Download, FileJson, FileSpreadsheet } from 'lucide-react';
import { RevenueChart } from '../components/analytics/RevenueChart.jsx';
import { EventComparisonChart } from '../components/analytics/EventComparisonChart.jsx';
import { AttendanceChart } from '../components/analytics/AttendanceChart.jsx';
import { RevenueByTierTable } from '../components/analytics/RevenueByTierTable.jsx';
import { LoadingSpinner } from '../components/common/LoadingSpinner.jsx';
import { Sidebar } from '../components/layout/Sidebar.jsx';
import { analyticsApi } from '../services/analyticsApi.js';
import { formatCurrency } from '../utils/formatters.js';

export function ReportsAnalyticsPage() {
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
            <h1 className="page-title">Reports &amp; Analytics</h1>
            <p className="page-subtitle">
              Revenue reports, attendance percentages, event comparisons, and exports
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <a href={analyticsApi.exportCsvUrl()} className="btn btn-light btn-sm" download>
              <FileSpreadsheet size={15} /> Export CSV
            </a>
            <a href={analyticsApi.exportJsonUrl()} className="btn btn-secondary btn-sm" download>
              <FileJson size={15} /> Export JSON
            </a>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Generating analytics reports..." />
        ) : !data ? null : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
            <div className="grid-2">
              <RevenueChart
                title="Monthly Revenue Trend"
                items={(data.revenueTrend || []).map((m) => ({
                  label: m.month,
                  revenue: m.revenue,
                }))}
              />
              <RevenueChart
                title="Ticket Category Sales ($)"
                items={(data.revenueByTier || []).map((t) => ({
                  label: `${t.category.toUpperCase()} (${t.tickets} tix)`,
                  revenue: t.revenue,
                }))}
              />
            </div>

            <EventComparisonChart comparisons={data.eventComparisons || []} />
            <AttendanceChart comparisons={data.eventComparisons || []} />
            <RevenueByTierTable tiers={data.revenueByTier || []} />

            <div className="card">
              <h3 style={{ marginBottom: 'var(--space-4)' }}>Event-by-Event Comparison Matrix</h3>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Event</th>
                      <th>Capacity</th>
                      <th>Sold</th>
                      <th>Sell-Through %</th>
                      <th>Checked In</th>
                      <th>Attendance %</th>
                      <th>Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.eventComparisons.map((ev) => (
                      <tr key={ev.eventId}>
                        <td>
                          <strong>{ev.title}</strong>
                        </td>
                        <td>{ev.capacity}</td>
                        <td>{ev.ticketsSold}</td>
                        <td>{ev.sellThroughPercent}%</td>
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
