import React, { useState } from 'react';
import { Lock, Save, User } from 'lucide-react';
import { Badge } from '../components/common/Badge.jsx';
import { Button } from '../components/common/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { authApi } from '../services/authApi.js';

export function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const { addToast } = useToast();

  const [profile, setProfile] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    organization: user?.organization || '',
    bio: user?.bio || '',
  });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [saving, setSaving] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(profile);
      addToast('Your profile has been updated.', 'Profile Saved');
    } catch (err) {
      addToast(err.message, 'Update Failed');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      await authApi.changePassword(passwords);
      setPasswords({ currentPassword: '', newPassword: '' });
      addToast('Password updated successfully.', 'Security Updated');
    } catch (err) {
      addToast(err.message, 'Password Error');
    }
  };

  return (
    <div className="container" style={{ maxWidth: 880 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Profile &amp; Account Settings</h1>
          <p className="page-subtitle">Manage your identity, organization, and security preferences</p>
        </div>
        <Badge variant="primary">{user?.role}</Badge>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <form className="card form-grid" onSubmit={handleSaveProfile}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <User size={18} color="#A56DE2" />
            <h3 style={{ margin: 0 }}>Personal Details</h3>
          </div>

          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" value={user?.email || ''} disabled />
          </div>

          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              className="form-input"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <input
              className="form-input"
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Organization</label>
            <input
              className="form-input"
              value={profile.organization}
              onChange={(e) => setProfile({ ...profile, organization: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Bio</label>
            <textarea
              rows={3}
              className="form-textarea"
              value={profile.bio}
              onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
            />
          </div>

          <Button type="submit" disabled={saving}>
            <Save size={15} /> {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </form>

        <form className="card form-grid" onSubmit={handleChangePassword}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Lock size={18} color="#A56DE2" />
            <h3 style={{ margin: 0 }}>Change Password</h3>
          </div>

          <div className="form-group">
            <label className="form-label">Current Password</label>
            <input
              type="password"
              className="form-input"
              required
              value={passwords.currentPassword}
              onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">New Password</label>
            <input
              type="password"
              className="form-input"
              required
              minLength={6}
              value={passwords.newPassword}
              onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
            />
          </div>

          <Button type="submit" variant="secondary">
            Update Password
          </Button>
        </form>
      </div>
    </div>
  );
}
