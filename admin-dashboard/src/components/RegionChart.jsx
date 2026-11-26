import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell
} from 'recharts'

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="tooltip-box">
        <div style={{ fontWeight: 600, marginBottom: 6, fontSize: 12 }}>{label}</div>
        {payload.map((p, i) => (
          <div key={i} style={{ fontSize: 11, marginTop: 2 }}>
            <span style={{ color: 'var(--text-secondary)' }}>{p.dataKey === 'total_accidents' ? 'Total' : p.dataKey === 'completed' ? 'Completed' : p.dataKey}: </span>
            <span style={{ fontWeight: 600, color: 'var(--text)' }}>{p.value}</span>
          </div>
        ))}
      </div>
    )
  }
  return null
}

export default function RegionChart({ data, loading }) {
  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 240, padding: '0 8px' }}>
      {[...Array(6)].map((_, i) => (
        <div key={i} className="skeleton" style={{ flex: 1, height: `${60 + Math.random() * 120}px`, borderRadius: 4 }} />
      ))}
    </div>
  )

  const chartData = (data || []).slice(0, 10)

  if (!chartData.length) return (
    <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 40, fontSize: 13 }}>
      No regional data available
    </div>
  )

  return (
    <div className="chart-container" style={{ height: 280 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }} barGap={3}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={true} vertical={false} />
          <XAxis
            dataKey="region"
            tick={{ fontSize: 10, fill: 'var(--text-muted)', fontFamily: 'Poppins' }}
            axisLine={false}
            tickLine={false}
            interval={0}
            angle={-20}
            textAnchor="end"
            height={40}
          />
          <YAxis
            tick={{ fontSize: 10, fill: 'var(--text-muted)', fontFamily: 'Poppins' }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--surface)', opacity: 0.4 }} />
          <Bar dataKey="total_accidents" radius={[4, 4, 0, 0]} fill="#60A5FA" name="Total">
            {chartData.map((_, i) => (
              <Cell key={i} fill={`rgba(96,165,250,${0.5 + (chartData.length - i) / chartData.length * 0.5})`} />
            ))}
          </Bar>
          <Bar dataKey="completed" radius={[4, 4, 0, 0]} fill="#4ADE80" opacity={0.85} name="Completed" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
