import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const SEVERITY_COLORS = {
  critical: '#F87171',
  high: '#FB923C',
  medium: '#FBBF24',
  low: '#4ADE80',
}

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="tooltip-box">
        <strong style={{ textTransform: 'capitalize' }}>{payload[0].name}</strong>
        <div style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{payload[0].value} accidents</div>
      </div>
    )
  }
  return null
}

export default function SeverityDonut({ data, loading }) {
  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 240 }}>
      <div className="skeleton" style={{ width: 180, height: 180, borderRadius: '50%' }} />
    </div>
  )

  const chartData = Object.entries(data || {}).map(([key, value]) => ({
    name: key,
    value,
    color: SEVERITY_COLORS[key] || '#888',
  })).filter(d => d.value > 0)

  if (!chartData.length) return (
    <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 40, fontSize: 13 }}>
      No accident data yet
    </div>
  )

  return (
    <div className="chart-container" style={{ height: 260 }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={68}
            outerRadius={100}
            paddingAngle={3}
            dataKey="value"
            strokeWidth={0}
          >
            {chartData.map((entry, i) => (
              <Cell key={i} fill={entry.color} opacity={0.92} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            iconType="circle"
            iconSize={8}
            formatter={(value) => (
              <span style={{ color: 'var(--text-secondary)', fontSize: 12, textTransform: 'capitalize', fontFamily: 'Poppins' }}>
                {value}
              </span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
