import React, { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  Calendar,
  Compass,
  LayoutDashboard,
  LogOut,
  Menu,
  QrCode,
  Shield,
  Sparkles,
  Ticket,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { notificationApi } from '../../services/notificationApi.js';

export function Navbar() {
  const { user, isAuthenticated, isOrganizer, isAdmin, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      setUnreadCount(0);
      return;
    }
    notificationApi
      .list(true)
      .then((data) => setUnreadCount(data.unreadCount || 0))
      .catch(() => {});
  }, [isAuthenticated]);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand-logo" onClick={() => setMenuOpen(false)}>
          <span className="brand-icon">
            <Sparkles size={20} />
          </span>
          <span>Eventify</span>
        </Link>

        <nav className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <NavLink
            to="/explore"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={() => setMenuOpen(false)}
          >
            <Compass size={16} /> Explore
          </NavLink>

          {isAuthenticated && (
            <NavLink
              to="/my-tickets"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              <Ticket size={16} /> My Tickets
            </NavLink>
          )}

          {isOrganizer && (
            <>
              <NavLink
                to="/organizer"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setMenuOpen(false)}
              >
                <LayoutDashboard size={16} /> Organizer
              </NavLink>
              <NavLink
                to="/organizer/checkin"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setMenuOpen(false)}
              >
                <QrCode size={16} /> QR Check-In
              </NavLink>
            </>
          )}

          {isAdmin && (
            <NavLink
              to="/admin"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              <Shield size={16} /> Admin
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          {isAuthenticated ? (
            <>
              <Link
                to="/notifications"
                className="btn btn-secondary btn-sm"
                style={{ position: 'relative' }}
                aria-label="Notifications"
              >
                <Bell size={16} />
                {unreadCount > 0 && (
                  <span
                    className="badge badge-light"
                    style={{ padding: '0.1rem 0.45rem', fontSize: '0.7rem' }}
                  >
                    {unreadCount}
                  </span>
                )}
              </Link>
              <Link to="/profile" className="btn btn-secondary btn-sm">
                <User size={15} />
                <span>{user.name.split(' ')[0]}</span>
              </Link>
              <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <Link to="/auth" className="btn btn-primary btn-sm">
              <Calendar size={15} /> Sign In / Join
            </Link>
          )}

          <button
            type="button"
            className="btn btn-ghost btn-sm mobile-menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}
