import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

export default function KPICard({ title, value, subtitle, icon: Icon, color = 'default', trend, trendLabel, loading }) {
  const colorMap = {
    default: { icon: 'var(--primary-muted)', text: 'var(--text)' },
    success: { icon: 'var(--success-bg)', text: 'var(--success)' },
    error: { icon: 'var(--error-bg)', text: 'var(--error)' },
    warning: { icon: 'var(--warning-bg)', text: 'var(--warning)' },
    info: { icon: 'var(--info-bg)', text: 'var(--info)' },
    critical: { icon: 'rgba(248,113,113,0.12)', text: 'var(--severity-critical)' },
  }
  const c = colorMap[color] || colorMap.default

  return (
    <div className="kpi-card">
      <div className="kpi-top">
        {Icon && (
          <div className="kpi-icon" style={{ background: c.icon }}>
            <Icon size={18} color={c.text} strokeWidth={1.75} />
          </div>
        )}
        {trend !== undefined && (
          <div className={`kpi-trend kpi-trend-${trend > 0 ? 'up' : trend < 0 ? 'down' : 'flat'}`}>
            {trend > 0 ? <TrendingUp size={13} /> : trend < 0 ? <TrendingDown size={13} /> : <Minus size={13} />}
            {trendLabel || `${Math.abs(trend)}%`}
          </div>
        )}
      </div>

      {loading ? (
        <>
          <div className="skeleton" style={{ height: 32, width: '60%', margin: '12px 0 6px' }} />
          <div className="skeleton" style={{ height: 14, width: '80%' }} />
        </>
      ) : (
        <>
          <div className="kpi-value">{value ?? '—'}</div>
          <div className="kpi-title">{title}</div>
          {subtitle && <div className="kpi-subtitle">{subtitle}</div>}
        </>
      )}

      <style>{`
        .kpi-card {
          background: var(--bg-card);
          border: 1px solid var(--border-card);
          border-radius: var(--radius-lg);
          padding: 22px 22px 20px;
          display: flex;
          flex-direction: column;
          transition: transform 0.2s ease, background 0.2s ease, box-shadow 0.2s ease;
          cursor: default;
        }
        .kpi-card:hover {
          transform: translateY(-2px);
          background: var(--bg-card-hover);
          box-shadow: 0 8px 24px rgba(0,0,0,0.15);
        }
        .kpi-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 14px;
        }
        .kpi-icon {
          width: 40px; height: 40px;
          border-radius: var(--radius-md);
          display: flex; align-items: center; justify-content: center;
        }
        .kpi-trend {
          display: flex; align-items: center; gap: 4px;
          font-size: 11px; font-weight: 600;
          padding: 3px 8px;
          border-radius: var(--radius-full);
        }
        .kpi-trend-up { color: var(--success); background: var(--success-bg); }
        .kpi-trend-down { color: var(--error); background: var(--error-bg); }
        .kpi-trend-flat { color: var(--text-muted); background: var(--surface); }

        .kpi-value {
          font-size: 30px;
          font-weight: 800;
          color: var(--text);
          letter-spacing: -0.5px;
          line-height: 1;
          margin-bottom: 6px;
        }
        .kpi-title {
          font-size: 13px;
          font-weight: 500;
          color: var(--text-secondary);
        }
        .kpi-subtitle {
          font-size: 11px;
          color: var(--text-muted);
          margin-top: 3px;
        }
      `}</style>
    </div>
  )
}
