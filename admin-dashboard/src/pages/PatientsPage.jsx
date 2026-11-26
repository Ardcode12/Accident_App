import { useState, useEffect, useCallback } from 'react'
import { format, parseISO, differenceInMinutes } from 'date-fns'
import Header from '../components/Header'
import { adminApi } from '../services/api'
import { HeartPulse, Building2, Clock, TrendingUp, CheckCircle, Truck } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'

function fmtDate(d) {
  try { return format(parseISO(d), 'dd MMM yy, HH:mm') } catch { return d || '—' }
}

function responseTime(a) {
  if (!a.accepted_at || !a.reported_at) return null
  try {
    return differenceInMinutes(parseISO(a.accepted_at), parseISO(a.reported_at))
  } catch { return null }
}

function fullTime(a) {
  if (!a.completed_at || !a.reported_at) return null
  try {
    return differenceInMinutes(parseISO(a.completed_at), parseISO(a.reported_at))
  } catch { return null }
}

export default function PatientsPage() {
  const [accidents, setAccidents] = useState([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      // Load completed accidents (recovered patients)
      const res = await adminApi.getAccidents({ acc_status: 'completed', limit: 200 })
      setAccidents(res.data.accidents || [])
      setTotal(res.data.total || 0)

      // Also load in_progress for active patients
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  // Hospital breakdown
  const hospitalMap = {}
  accidents.forEach(a => {
    if (a.hospital_name) {
      hospitalMap[a.hospital_name] = (hospitalMap[a.hospital_name] || 0) + 1
    }
  })
  const hospitalData = Object.entries(hospitalMap)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)

  // Response time stats
  const responseTimes = accidents.map(responseTime).filter(t => t !== null && t >= 0)
  const avgResponse = responseTimes.length > 0 ? Math.round(responseTimes.reduce((s, t) => s + t, 0) / responseTimes.length) : null
  const minResponse = responseTimes.length > 0 ? Math.min(...responseTimes) : null
  const maxResponse = responseTimes.length > 0 ? Math.max(...responseTimes) : null

  const fullTimes = accidents.map(fullTime).filter(t => t !== null && t >= 0)
  const avgFullTime = fullTimes.length > 0 ? Math.round(fullTimes.reduce((s, t) => s + t, 0) / fullTimes.length) : null

  return (
    <>
      <Header title="Patients" subtitle="Recovery and transport analytics" onRefresh={load} isLoading={loading} />
      <div className="page-content">
        {/* KPIs */}
        <div className="grid-4" style={{ marginBottom: 24 }}>
          {[
            { label: 'Total Recovered', value: total, icon: HeartPulse, color: 'var(--success)', bg: 'var(--success-bg)' },
            { label: 'Avg Response Time', value: avgResponse !== null ? `${avgResponse} min` : '—', icon: Clock, color: 'var(--info)', bg: 'var(--info-bg)' },
            { label: 'Avg Full Rescue Time', value: avgFullTime !== null ? `${avgFullTime} min` : '—', icon: TrendingUp, color: 'var(--warning)', bg: 'var(--warning-bg)' },
            { label: 'Hospitals Used', value: Object.keys(hospitalMap).length, icon: Building2, color: 'var(--severity-high)', bg: 'rgba(251,146,60,0.12)' },
          ].map(s => (
            <div key={s.label} className="card" style={{ padding: '20px 22px' }}>
              {loading
                ? <>
                    <div className="skeleton" style={{ width: 36, height: 36, borderRadius: 10, marginBottom: 12 }} />
                    <div className="skeleton" style={{ height: 30, width: '60%', marginBottom: 6, borderRadius: 4 }} />
                    <div className="skeleton" style={{ height: 14, width: '80%', borderRadius: 4 }} />
                  </>
                : <>
                    <div style={{ width: 40, height: 40, borderRadius: 12, background: s.bg, color: s.color, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
                      <s.icon size={18} />
                    </div>
                    <div style={{ fontSize: 28, fontWeight: 800, color: s.color, marginBottom: 4 }}>{s.value}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500 }}>{s.label}</div>
                  </>
              }
            </div>
          ))}
        </div>

        <div className="grid-2" style={{ marginBottom: 24 }}>
          {/* Hospital chart */}
          <div className="card">
            <div style={{ marginBottom: 16 }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>Patients per Hospital</h3>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Transport destinations from completed rescues</p>
            </div>
            {loading ? (
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 200 }}>
                {[...Array(5)].map((_, i) => <div key={i} className="skeleton" style={{ flex: 1, height: `${40 + i * 30}px`, borderRadius: 4 }} />)}
              </div>
            ) : hospitalData.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 40, fontSize: 13 }}>No hospital transport data yet</div>
            ) : (
              <div style={{ height: 250 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={hospitalData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={true} horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 10, fill: 'var(--text-muted)', fontFamily: 'Poppins' }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <YAxis dataKey="name" type="category" tick={{ fontSize: 10, fill: 'var(--text-muted)', fontFamily: 'Poppins' }} axisLine={false} tickLine={false} width={100} />
                    <Tooltip
                      content={({ active, payload }) => active && payload?.length ? (
                        <div className="tooltip-box">
                          <strong>{payload[0].payload.name}</strong>
                          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{payload[0].value} patients transported</div>
                        </div>
                      ) : null}
                    />
                    <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                      {hospitalData.map((_, i) => (
                        <Cell key={i} fill={`rgba(96,165,250,${0.5 + (hospitalData.length - i) / hospitalData.length * 0.5})`} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Response time card */}
          <div className="card">
            <div style={{ marginBottom: 20 }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>Response Time Analysis</h3>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Time from accident report to first responder acceptance</p>
            </div>
            {loading ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: 60, borderRadius: 10 }} />)}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[
                  { label: 'Average Response', value: avgResponse !== null ? `${avgResponse} min` : '—', color: 'var(--info)', bg: 'var(--info-bg)' },
                  { label: 'Fastest Response', value: minResponse !== null ? `${minResponse} min` : '—', color: 'var(--success)', bg: 'var(--success-bg)' },
                  { label: 'Slowest Response', value: maxResponse !== null ? `${maxResponse} min` : '—', color: 'var(--error)', bg: 'var(--error-bg)' },
                  { label: 'Avg Full Rescue (report→complete)', value: avgFullTime !== null ? `${avgFullTime} min` : '—', color: 'var(--warning)', bg: 'var(--warning-bg)' },
                ].map(s => (
                  <div key={s.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: s.bg, borderRadius: 10 }}>
                    <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)' }}>{s.label}</span>
                    <span style={{ fontSize: 20, fontWeight: 800, color: s.color }}>{s.value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Completed accidents table */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '20px 20px 0', display: 'flex', alignItems: 'center', gap: 10, marginBottom: 0 }}>
            <CheckCircle size={16} color="var(--success)" />
            <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>Recovered Patients Log</h3>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Acc. ID</th>
                  <th>Region</th>
                  <th>Severity</th>
                  <th>Hospital</th>
                  <th>Reported</th>
                  <th>Completed</th>
                  <th>Response Time</th>
                  <th>Full Time</th>
                  <th>Driver ID</th>
                </tr>
              </thead>
              <tbody>
                {loading
                  ? [...Array(8)].map((_, i) => (
                      <tr key={i}>
                        {[...Array(9)].map((_, j) => (
                          <td key={j}><div className="skeleton" style={{ height: 14, borderRadius: 4, width: '80%' }} /></td>
                        ))}
                      </tr>
                    ))
                  : accidents.length === 0
                    ? <tr><td colSpan={9} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 48 }}>No recovered patients yet</td></tr>
                    : accidents.slice(0, 50).map(a => {
                        const rt = responseTime(a)
                        const ft = fullTime(a)
                        return (
                          <tr key={a.id}>
                            <td style={{ fontWeight: 700, color: 'var(--text)', fontSize: 12 }}>#{a.id}</td>
                            <td style={{ fontSize: 12 }}>{a.region || '—'}</td>
                            <td><span className={`badge badge-${a.severity}`}>{a.severity}</span></td>
                            <td style={{ fontSize: 12, maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {a.hospital_name || <span style={{ color: 'var(--text-disabled)' }}>—</span>}
                            </td>
                            <td style={{ fontSize: 11, whiteSpace: 'nowrap', color: 'var(--text-muted)' }}>{fmtDate(a.reported_at)}</td>
                            <td style={{ fontSize: 11, whiteSpace: 'nowrap', color: 'var(--text-muted)' }}>{fmtDate(a.completed_at)}</td>
                            <td>
                              {rt !== null
                                ? <span style={{ fontSize: 12, fontWeight: 600, color: rt < 5 ? 'var(--success)' : rt < 15 ? 'var(--warning)' : 'var(--error)' }}>
                                    {rt} min
                                  </span>
                                : '—'
                              }
                            </td>
                            <td>
                              {ft !== null
                                ? <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--info)' }}>{ft} min</span>
                                : '—'
                              }
                            </td>
                            <td style={{ fontSize: 12 }}>{a.accepted_by_user_id ? `#${a.accepted_by_user_id}` : '—'}</td>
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
