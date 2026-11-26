import { useState, useEffect, useCallback } from 'react'
import Header from '../components/Header'
import KPICard from '../components/KPICard'
import SeverityDonut from '../components/SeverityDonut'
import TrendChart from '../components/TrendChart'
import { adminApi } from '../services/api'
import {
  AlertTriangle, Activity, Users, HeartPulse,
  Truck, Clock, Building2
} from 'lucide-react'

export default function OverviewPage() {
  const [overview, setOverview] = useState(null)
  const [trends, setTrends] = useState(null)
  const [loading, setLoading] = useState(true)
  const [trendDays, setTrendDays] = useState(30)
  const [trendMode, setTrendMode] = useState('total')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [ovRes, trRes] = await Promise.all([
        adminApi.getOverview(),
        adminApi.getTrends(trendDays),
      ])
      setOverview(ovRes.data)
      setTrends(trRes.data.trends)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [trendDays])

  useEffect(() => { load() }, [load])

  const severity = overview?.severity_breakdown || {}
  const status = overview?.status_breakdown || {}

  return (
    <>
      <Header
        title="Overview"
        subtitle="Real-time government accident tracking dashboard"
        onRefresh={load}
        isLoading={loading}
      />
      <div className="page-content">
        {/* KPI Row */}
        <div className="grid-4" style={{ marginBottom: 28 }}>
          <KPICard
            title="Total Accidents"
            value={overview?.total_accidents?.toLocaleString()}
            icon={AlertTriangle}
            color="error"
            loading={loading}
            subtitle="All time recorded"
          />
          <KPICard
            title="Active Incidents"
            value={overview?.active_accidents}
            icon={Activity}
            color="warning"
            loading={loading}
            subtitle="Currently ongoing"
          />
          <KPICard
            title="Patients Recovered"
            value={overview?.recovered_patients}
            icon={HeartPulse}
            color="success"
            loading={loading}
            subtitle="Successfully completed"
          />
          <KPICard
            title="Registered Drivers"
            value={overview?.total_drivers}
            icon={Users}
            color="info"
            loading={loading}
            subtitle={`${overview?.active_drivers ?? '—'} currently active`}
          />
        </div>

        {/* Second row */}
        <div className="grid-4" style={{ marginBottom: 28 }}>
          <KPICard
            title="Ambulance Drivers"
            value={overview?.ambulance_drivers}
            icon={Truck}
            color="default"
            loading={loading}
          />
          <KPICard
            title="Volunteer Drivers"
            value={overview?.volunteer_drivers}
            icon={Truck}
            color="default"
            loading={loading}
          />
          <KPICard
            title="Avg Response Time"
            value={overview?.avg_response_time_minutes ? `${overview.avg_response_time_minutes} min` : '—'}
            icon={Clock}
            color="info"
            loading={loading}
            subtitle="From report to acceptance"
          />
          <KPICard
            title="Critical Incidents"
            value={severity.critical ?? 0}
            icon={AlertTriangle}
            color="critical"
            loading={loading}
            subtitle="High-severity accidents"
          />
        </div>

        {/* Charts row */}
        <div className="grid-2" style={{ marginBottom: 28 }}>
          {/* Trend chart */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>Accident Trends</h3>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Daily accident frequency</p>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {[7, 14, 30, 90].map(d => (
                  <button
                    key={d}
                    className={`btn btn-sm ${trendDays === d ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setTrendDays(d)}
                  >{d}d</button>
                ))}
                <button
                  className={`btn btn-sm ${trendMode === 'severity' ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => setTrendMode(m => m === 'total' ? 'severity' : 'total')}
                >By Severity</button>
              </div>
            </div>
            <TrendChart data={trends} loading={loading} mode={trendMode} />
          </div>

          {/* Donut */}
          <div className="card">
            <div style={{ marginBottom: 20 }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>Severity Breakdown</h3>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>All-time distribution by severity</p>
            </div>
            <SeverityDonut data={severity} loading={loading} />
          </div>
        </div>

        {/* Status + Hospitals */}
        <div className="grid-2">
          {/* Status breakdown */}
          <div className="card">
            <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)', marginBottom: 18 }}>Status Breakdown</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {loading
                ? [...Array(5)].map((_, i) => <div key={i} className="skeleton" style={{ height: 36, borderRadius: 8 }} />)
                : Object.entries(status).map(([s, count]) => {
                    const total = overview?.total_accidents || 1
                    const pct = Math.round(count / total * 100)
                    const colorMap = {
                      pending: 'var(--text-muted)',
                      alerted: 'var(--warning)',
                      accepted: 'var(--info)',
                      in_progress: 'var(--severity-high)',
                      completed: 'var(--success)',
                      cancelled: 'var(--error)',
                    }
                    const color = colorMap[s] || 'var(--text-muted)'
                    return (
                      <div key={s}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                          <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                            {s.replace(/_/g, ' ')}
                          </span>
                          <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text)' }}>{count}</span>
                        </div>
                        <div style={{ background: 'var(--surface)', borderRadius: 4, height: 6, overflow: 'hidden' }}>
                          <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: 4, transition: 'width 0.6s ease' }} />
                        </div>
                      </div>
                    )
                  })
              }
            </div>
          </div>

          {/* Top hospitals */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
              <Building2 size={16} color="var(--info)" />
              <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>Top Hospitals Used</h3>
            </div>
            {loading
              ? [...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: 44, borderRadius: 8, marginBottom: 10 }} />)
              : (overview?.top_hospitals || []).length === 0
                ? <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No hospital data yet</p>
                : (overview?.top_hospitals || []).map((h, i) => (
                    <div key={i} style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '10px 0',
                      borderBottom: '1px solid var(--border-light)',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 28, height: 28, borderRadius: 8,
                          background: 'var(--info-bg)', color: 'var(--info)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 11, fontWeight: 700,
                        }}>{i + 1}</div>
                        <span style={{ fontSize: 13, color: 'var(--text)', fontWeight: 500 }}>{h.name}</span>
                      </div>
                      <span className="badge badge-info">{h.count} patients</span>
                    </div>
                  ))
            }
          </div>
        </div>
      </div>
    </>
  )
}
