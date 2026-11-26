import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard, AlertTriangle, MapPin, Users, HeartPulse,
  LogOut, ChevronLeft, ChevronRight, Shield
} from 'lucide-react'

const NAV_ITEMS = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Overview' },
  { to: '/accidents', icon: AlertTriangle, label: 'Accidents' },
  { to: '/regions', icon: MapPin, label: 'Districts' },
  { to: '/drivers', icon: Users, label: 'Drivers' },
  { to: '/patients', icon: HeartPulse, label: 'Patients' },
]

export default function Sidebar({ collapsed, onToggle }) {
  const { logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <aside className={`sidebar${collapsed ? ' sidebar-collapsed' : ''}`}>
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <Shield size={20} />
        </div>
        {!collapsed && (
          <div className="sidebar-logo-text">
            <span className="sidebar-logo-name">AccidentLink</span>
            <span className="sidebar-logo-sub">Gov Dashboard</span>
          </div>
        )}
      </div>

      {/* Divider */}
      <div className="sidebar-divider" />

      {/* Nav */}
      <nav className="sidebar-nav">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
            title={collapsed ? label : ''}
          >
            <Icon size={18} strokeWidth={1.75} />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Bottom */}
      <div className="sidebar-bottom">
        <div className="sidebar-divider" />
        <button className="sidebar-link sidebar-logout" onClick={handleLogout} title={collapsed ? 'Logout' : ''}>
          <LogOut size={18} strokeWidth={1.75} />
          {!collapsed && <span>Logout</span>}
        </button>
        <button className="sidebar-collapse-btn" onClick={onToggle} title="Toggle sidebar">
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      <style>{`
        .sidebar {
          position: fixed;
          left: 0; top: 0; bottom: 0;
          width: var(--sidebar-width);
          background: var(--bg-elevated);
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          z-index: 200;
          transition: width 0.3s ease;
          overflow: hidden;
        }
        .sidebar.sidebar-collapsed { width: 72px; }

        .sidebar-logo {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 20px 18px;
          min-height: var(--header-height);
        }
        .sidebar-logo-icon {
          width: 38px; height: 38px;
          background: var(--primary);
          color: var(--bg);
          border-radius: 10px;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .sidebar-logo-text { overflow: hidden; }
        .sidebar-logo-name {
          display: block;
          font-size: 14px; font-weight: 700;
          color: var(--text);
          white-space: nowrap;
        }
        .sidebar-logo-sub {
          display: block;
          font-size: 10px;
          color: var(--text-muted);
          font-weight: 500;
          letter-spacing: 0.3px;
          white-space: nowrap;
        }

        .sidebar-divider {
          border: none;
          border-top: 1px solid var(--border);
          margin: 0 14px;
        }

        .sidebar-nav {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 4px;
          padding: 12px 10px;
          overflow-y: auto;
        }

        .sidebar-link {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 11px 12px;
          border-radius: var(--radius-md);
          color: var(--text-muted);
          font-size: 13px;
          font-weight: 500;
          text-decoration: none;
          transition: all 0.18s ease;
          white-space: nowrap;
          background: transparent;
          border: none;
          width: 100%;
          cursor: pointer;
          font-family: 'Poppins', sans-serif;
        }
        .sidebar-link:hover {
          background: var(--surface);
          color: var(--text);
        }
        .sidebar-link.active {
          background: var(--glass-highlight);
          color: var(--primary);
          font-weight: 600;
        }
        .sidebar-link.active svg { stroke: var(--primary); }

        .sidebar-bottom {
          padding-bottom: 12px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .sidebar-logout { margin: 8px 10px 4px; width: calc(100% - 20px); color: var(--error); }
        .sidebar-logout:hover { background: var(--error-bg); color: var(--error); }

        .sidebar-collapse-btn {
          display: flex; align-items: center; justify-content: center;
          margin: 4px 10px;
          padding: 8px;
          background: transparent;
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          color: var(--text-muted);
          cursor: pointer;
          transition: all 0.2s ease;
          font-family: 'Poppins', sans-serif;
        }
        .sidebar-collapse-btn:hover { background: var(--surface); color: var(--text); }
      `}</style>
    </aside>
  )
}
