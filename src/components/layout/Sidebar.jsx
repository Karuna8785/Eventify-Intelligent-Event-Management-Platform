import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  CalendarPlus,
  LayoutDashboard,
  Megaphone,
  QrCode,
  Users,
} from 'lucide-react';

export function Sidebar() {
  return (
    <aside className="sidebar">
      <div style={{ marginBottom: '0.5rem' }}>
        <span className="badge badge-primary">Organizer Workspace</span>
      </div>
      <div className="sidebar-section-title">Management</div>
      <nav className="sidebar-nav">
        <NavLink
          to="/organizer"
          end
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <LayoutDashboard size={17} /> Dashboard Overview
        </NavLink>
        <NavLink
          to="/organizer/events"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <CalendarPlus size={17} /> Events & Tickets
        </NavLink>
        <NavLink
          to="/organizer/checkin"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <QrCode size={17} /> QR Check-In Scanner
        </NavLink>
        <NavLink
          to="/organizer/attendees"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <Users size={17} /> Attendee Directory
        </NavLink>
      </nav>

      <div className="sidebar-section-title">Insights & Comms</div>
      <nav className="sidebar-nav">
        <NavLink
          to="/organizer/reports"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <BarChart3 size={17} /> Reports & Exports
        </NavLink>
        <NavLink
          to="/notifications"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <Megaphone size={17} /> Announcements
        </NavLink>
      </nav>
    </aside>
  );
}
