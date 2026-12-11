import React, { useCallback, useEffect, useState } from 'react';
import { Shield, Users } from 'lucide-react';
import { KpiCard } from '../components/analytics/KpiCard.jsx';
import { Badge } from '../components/common/Badge.jsx';
import { Button } from '../components/common/Button.jsx';
import { LoadingSpinner } from '../components/common/LoadingSpinner.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { adminApi } from '../services/adminApi.js';

export function AdminPanelPage() {
  const [users, setUsers] = useState([]);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  const loadAdmin = useCallback(() => {
    setLoading(true);
    Promise.all([adminApi.listUsers(), adminApi.overview()])
      .then(([uData, oData]) => {
        setUsers(uData.users || []);
        setOverview(oData);
      })
      .catch((err) => addToast(err.message, 'Admin Load Error'))
      .finally(() => setLoading(false));
  }, [addToast]);

  useEffect(() => {
    loadAdmin();
  }, [loadAdmin]);

  const handleRoleChange = async (userId, role) => {
    try {
      await adminApi.updateUser(userId, { role });
      addToast(`User role updated to ${role}.`, 'Role Updated');
      loadAdmin();
    } catch (err) {
      addToast(err.message, 'Update Failed');
    }
  };

  const handleToggleActive = async (u) => {
    try {
      await adminApi.updateUser(u.id, { isActive: !u.isActive });
      addToast(`Account ${u.isActive ? 'deactivated' : 'activated'}.`, 'Status Updated');
      loadAdmin();
    } catch (err) {
      addToast(err.message, 'Update Failed');
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Control Center</h1>
          <p className="page-subtitle">Platform-wide user roles, account status, and system metrics</p>
        </div>
        <Badge variant="primary">
          <Shield size={13} /> System Admin
        </Badge>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading platform administration..." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          {overview && (
            <div className="grid-4">
              <KpiCard label="Total Users" value={overview.totalUsers} icon={Users} />
              <KpiCard label="Organizers" value={overview.organizers} />
              <KpiCard label="Total Events" value={overview.totalEvents} />
              <KpiCard label="Total Bookings" value={overview.totalBookings} />
            </div>
          )}

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Organization</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <strong>{u.name}</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--ev-light-lilac)' }}>{u.email}</div>
                    </td>
                    <td>{u.organization || '—'}</td>
                    <td>
                      <select
                        className="form-select"
                        style={{ maxWidth: 150, padding: '0.35rem 0.6rem' }}
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      >
                        <option value="attendee">attendee</option>
                        <option value="organizer">organizer</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td>
                      <Badge variant={u.isActive !== false ? 'primary' : 'outline'}>
                        {u.isActive !== false ? 'Active' : 'Suspended'}
                      </Badge>
                    </td>
                    <td>
                      <Button variant="secondary" size="sm" onClick={() => handleToggleActive(u)}>
                        {u.isActive !== false ? 'Suspend' : 'Activate'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
