import { useState, useEffect, useCallback } from 'react'
import Header from '../components/Header'
import RegionChart from '../components/RegionChart'
import { adminApi } from '../services/api'
import { MapPin, TrendingUp, Activity } from 'lucide-react'

export default function RegionsPage() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [unresolved, setUnresolved] = useState(0)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await adminApi.getRegions()
      setData(res.data.regions || [])
      setUnresolved(res.data.unresolved_locations || 0)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const totalAccidents = data.reduce((s, r) => s + r.total_accidents, 0)

  return (
    <>
      <Header title="Tamil Nadu Districts" subtitle="Accident analytics across all 38 districts" onRefresh={load} isLoading={loading} />
      <div className="page-content">
        {/* Region chart */}
        <div className="card" style={{ marginBottom: 24 }}>
          <div style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>Accidents by District</h3>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>All Tamil Nadu districts · {unresolved} unresolved accident locations</p>
          </div>
          <RegionChart data={data} loading={loading} />
        </div>

        {/* Region table */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '20px 20px 0', display: 'flex', alignItems: 'center', gap: 10 }}>
            <MapPin size={16} color="var(--info)" />
            <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>District Details</h3>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>District</th>
                  <th>Total Accidents</th>
                  <th>Active</th>
                  <th>Resolved</th>
                  <th>Recovery Rate</th>
                  <th>Critical</th>
                  <th>High</th>
                  <th>Medium</th>
                  <th>Low</th>
                  <th>% of All</th>
                </tr>
              </thead>
              <tbody>
                {loading
                  ? [...Array(6)].map((_, i) => (
                      <tr key={i}>
                        {[...Array(11)].map((_, j) => (
                          <td key={j}><div className="skeleton" style={{ height: 14, borderRadius: 4 }} /></td>
                        ))}
                      </tr>
                    ))
                  : data.length === 0
                    ? <tr><td colSpan={11} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 48 }}>No region data yet</td></tr>
                    : data.map((r, i) => {
                        const pct = totalAccidents > 0 ? (r.total_accidents / totalAccidents * 100).toFixed(1) : 0
                        return (
                          <tr key={r.region}>
                            <td style={{ fontWeight: 700, color: 'var(--text-muted)', width: 48 }}>#{i + 1}</td>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <MapPin size={13} color="var(--info)" />
                                 <span style={{ fontWeight: 600, color: 'var(--text)' }}>{r.region}<small style={{ display: 'block', color: 'var(--text-muted)', marginTop: 2 }}>{r.district_name_ta}</small></span>
                              </div>
                            </td>
                            <td style={{ fontWeight: 700, color: 'var(--text)' }}>{r.total_accidents}</td>
                            <td>
                              <span className="badge badge-warning">{r.active}</span>
                            </td>
                            <td>
                              <span className="badge badge-success">{r.completed}</span>
                            </td>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 100 }}>
                                <div style={{ flex: 1, background: 'var(--surface)', borderRadius: 4, height: 6, overflow: 'hidden' }}>
                                  <div style={{ width: `${r.recovery_rate}%`, height: '100%', background: 'var(--success)', borderRadius: 4 }} />
                                </div>
                                <span style={{ fontSize: 12, fontWeight: 600, color: r.recovery_rate > 70 ? 'var(--success)' : r.recovery_rate > 40 ? 'var(--warning)' : 'var(--error)' }}>
                                  {r.recovery_rate}%
                                </span>
                              </div>
                            </td>
                            <td><span style={{ color: 'var(--severity-critical)', fontWeight: 700 }}>{r.severity.critical}</span></td>
                            <td><span style={{ color: 'var(--severity-high)', fontWeight: 700 }}>{r.severity.high}</span></td>
                            <td><span style={{ color: 'var(--severity-medium)', fontWeight: 700 }}>{r.severity.medium}</span></td>
                            <td><span style={{ color: 'var(--severity-low)', fontWeight: 700 }}>{r.severity.low}</span></td>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 80 }}>
                                <div style={{ flex: 1, background: 'var(--surface)', borderRadius: 4, height: 6, overflow: 'hidden' }}>
                                  <div style={{ width: `${pct}%`, height: '100%', background: 'var(--info)', borderRadius: 4 }} />
                                </div>
                                <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{pct}%</span>
                              </div>
                            </td>
                          </tr>
                        )
                      })
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  )
}
