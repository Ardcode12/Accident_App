import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend
} from 'recharts'
import { format, parseISO } from 'date-fns'

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="tooltip-box">
        <div style={{ fontWeight: 600, marginBottom: 6, fontSize: 12 }}>
          {label ? format(parseISO(label), 'dd MMM yyyy') : label}
        </div>
        {payload.map((p, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, marginTop: 2 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: p.color }} />
            <span style={{ color: 'var(--text-secondary)', textTransform: 'capitalize' }}>{p.dataKey}:</span>
            <span style={{ fontWeight: 600, color: 'var(--text)' }}>{p.value}</span>
          </div>
        ))}
      </div>
    )
  }
  return null
}

export default function TrendChart({ data, loading, mode = 'total' }) {
  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 200, padding: '0 8px' }}>
      {[...Array(12)].map((_, i) => (
        <div key={i} className="skeleton" style={{ flex: 1, height: `${30 + Math.random() * 100}px`, borderRadius: 4 }} />
      ))}
    </div>
  )

  const chartData = (data || []).map(d => ({
    ...d,
    date: d.date,
  }))

  const areas = mode === 'severity'
    ? [
        { key: 'critical', color: '#F87171' },
        { key: 'high', color: '#FB923C' },
        { key: 'medium', color: '#FBBF24' },
        { key: 'low', color: '#4ADE80' },
      ]
    : [{ key: 'total', color: '#60A5FA' }]

  return (
    <div className="chart-container" style={{ height: 260 }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
          <defs>
            {areas.map(a => (
              <linearGradient key={a.key} id={`grad-${a.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={a.color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={a.color} stopOpacity={0.02} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={d => { try { return format(parseISO(d), 'dd MMM') } catch { return d } }}
            tick={{ fontSize: 10, fill: 'var(--text-muted)', fontFamily: 'Poppins' }}
            axisLine={false}
            tickLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            tick={{ fontSize: 10, fill: 'var(--text-muted)', fontFamily: 'Poppins' }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <Tooltip content={<CustomTooltip />} />
          {mode === 'severity' && (
            <Legend
              formatter={v => <span style={{ fontSize: 11, color: 'var(--text-secondary)', fontFamily: 'Poppins', textTransform: 'capitalize' }}>{v}</span>}
              iconType="circle" iconSize={8}
            />
          )}
          {areas.map(a => (
            <Area
              key={a.key}
              type="monotone"
              dataKey={a.key}
              stroke={a.color}
              strokeWidth={2}
              fill={`url(#grad-${a.key})`}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 0 }}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
