import React from 'react';
import { formatCurrency } from '../../utils/formatters.js';
import { Badge } from '../common/Badge.jsx';

export function RevenueByTierTable({ tiers = [] }) {
  return (
    <div className="card">
      <h3 style={{ marginBottom: 'var(--space-4)', fontSize: '1.1rem' }}>
        Ticket Category Sales Summary
      </h3>
      {tiers.length === 0 ? (
        <p style={{ color: 'var(--ev-light-lilac)', margin: 0 }}>No ticket sales recorded yet.</p>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Tickets Sold</th>
                <th>Total Revenue</th>
              </tr>
            </thead>
            <tbody>
              {tiers.map((tier) => (
                <tr key={tier.category}>
                  <td>
                    <Badge variant="primary">{tier.category}</Badge>
                  </td>
                  <td>{tier.tickets}</td>
                  <td>
                    <strong>{formatCurrency(tier.revenue)}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
