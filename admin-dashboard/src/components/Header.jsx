import { useState, useEffect } from 'react'
import { useTheme } from '../context/ThemeContext'
import { Sun, Moon, Bell, RefreshCw } from 'lucide-react'
import { format } from 'date-fns'

export default function Header({ title, subtitle, onRefresh, isLoading }) {
  const { theme, toggleTheme } = useTheme()
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  return (
    <header className="app-header">
      <div className="header-left">
        <div>
          <h1 className="header-title">{title}</h1>
          {subtitle && <p className="header-subtitle">{subtitle}</p>}
        </div>
      </div>

      <div className="header-right">
        {/* Live clock */}
        <div className="header-clock">
          <span className="header-clock-time">{format(time, 'HH:mm:ss')}</span>
          <span className="header-clock-date">{format(time, 'dd MMM yyyy')}</span>
        </div>

        {/* Refresh */}
        {onRefresh && (
          <button className="btn btn-icon btn-ghost" onClick={onRefresh} title="Refresh data">
            <RefreshCw size={16} className={isLoading ? 'spin' : ''} />
          </button>
        )}

        {/* Theme toggle */}
        <button
          className="btn btn-icon btn-ghost"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        {/* Admin badge */}
        <div className="header-admin-badge">
          <div className="header-admin-avatar">
            <span>G</span>
          </div>
          <div className="header-admin-info">
            <span className="header-admin-name">Gov Admin</span>
            <span className="header-admin-role">Administrator</span>
          </div>
        </div>
      </div>

      <style>{`
        .app-header {
          position: fixed;
          top: 0;
          right: 0;
          left: var(--sidebar-width);
          height: var(--header-height);
          background: var(--bg-elevated);
          border-bottom: 1px solid var(--border);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 32px;
          z-index: 100;
          transition: left 0.3s ease, background 0.3s ease;
        }
        .header-left { display: flex; align-items: center; gap: 16px; }
        .header-title {
          font-size: 17px; font-weight: 700; color: var(--text);
          letter-spacing: -0.2px;
        }
        .header-subtitle { font-size: 12px; color: var(--text-muted); }

        .header-right {
          display: flex; align-items: center; gap: 12px;
        }

        .header-clock {
          display: flex; flex-direction: column; align-items: flex-end;
          border-right: 1px solid var(--border);
          padding-right: 14px; margin-right: 4px;
        }
        .header-clock-time {
          font-size: 16px; font-weight: 700; color: var(--text);
          letter-spacing: 0.5px; font-variant-numeric: tabular-nums;
        }
        .header-clock-date { font-size: 10px; color: var(--text-muted); }

        .header-admin-badge {
          display: flex; align-items: center; gap: 10px;
          padding: 6px 12px 6px 8px;
          border: 1px solid var(--border);
          border-radius: var(--radius-full);
          background: var(--glass);
        }
        .header-admin-avatar {
          width: 30px; height: 30px;
          background: var(--primary);
          color: var(--bg);
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-size: 12px; font-weight: 700;
        }
        .header-admin-info { display: flex; flex-direction: column; }
        .header-admin-name { font-size: 12px; font-weight: 600; color: var(--text); }
        .header-admin-role { font-size: 10px; color: var(--text-muted); }

        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </header>
  )
}
