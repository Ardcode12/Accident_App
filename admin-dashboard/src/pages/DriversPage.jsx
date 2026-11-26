import { useState, useEffect, useCallback } from 'react'
import { format, parseISO } from 'date-fns'
import Header from '../components/Header'
import { adminApi } from '../services/api'
import { Search, X, ChevronRight, CheckCircle, Clock, Award, Truck } from 'lucide-react'

function fmtDate(d) {
  try { return format(parseISO(d), 'dd MMM yyyy') } catch { return d || '—' }
}

export default function DriversPage() {
  const [drivers, setDrivers] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [page, setPage] = useState(0)
  const PAGE = 40

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = { limit: PAGE, offset: page * PAGE }
      if (typeFilter) params.user_type = typeFilter
      const res = await adminApi.getDrivers(params)
      setDrivers(res.data.drivers || [])
      setTotal(res.data.total || 0)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [typeFilter, page])

  useEffect(() => { load() }, [load])

  const openDetail = async (id) => {
    setDetailLoading(true)
    setSelected({ id })
    try {
      const res = await adminApi.getDriver(id)
      setSelected(res.data)
    } catch (e) { console.error(e) }
    finally { setDetailLoading(false) }
  }

  const filtered = drivers.filter(d =>
    !search || [d.name, d.email, d.phone, d.license_number, d.ambulance_number, d.vehicle_number]
      .join(' ').toLowerCase().includes(search.toLowerCase())
  )

  const ambCount = drivers.filter(d => d.user_type === 'ambulance_driver').length
  const volCount = drivers.filter(d => d.user_type === 'volunteer_driver').length
  const verifiedCount = drivers.filter(d => d.is_verified).length
  const availableCount = drivers.filter(d => d.is_available).length

  return (
    <>
      <Header title="Drivers" subtitle={`${total} registered responders`} onRefresh={load} isLoading={loading} />
      <div className="page-content">
        {/* Quick stats */}
        <div className="grid-4" style={{ marginBottom: 24 }}>
          {[
            { label: 'Ambulance Drivers', value: ambCount, color: 'var(--info)', bg: 'var(--info-bg)' },
            { label: 'Volunteer Drivers', value: volCount, color: 'var(--success)', bg: 'var(--success-bg)' },
            { label: 'Verified', value: verifiedCount, color: 'var(--warning)', bg: 'var(--warning-bg)' },
            { label: 'Currently Available', value: availableCount, color: 'var(--severity-low)', bg: 'var(--success-bg)' },
          ].map(s => (
            <div key={s.label} className="card" style={{ padding: '18px 20px' }}>
              {loading
                ? <div className="skeleton" style={{ height: 40, borderRadius: 6 }} />
                : <>
                    <div style={{ fontSize: 28, fontWeight: 800, color: s.color, marginBottom: 4 }}>{s.value}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500 }}>{s.label}</div>
                  </>
              }
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="card" style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
              <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input className="input" placeholder="Search name, phone, license…" value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 36 }} />
            </div>
            <select className="input select" style={{ maxWidth: 180 }} value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
              <option value="">All Types</option>
              <option value="ambulance_driver">Ambulance Driver</option>
              <option value="volunteer_driver">Volunteer Driver</option>
            </select>
            {(search || typeFilter) && (
              <button className="btn btn-ghost btn-sm" onClick={() => { setSearch(''); setTypeFilter('') }}>
                <X size={14} /> Clear
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Driver</th>
                  <th>Type</th>
                  <th>Phone</th>
                  <th>License</th>
                  <th>Vehicle</th>
                  <th>Missions</th>
                  <th>Acceptance</th>
                  <th>Status</th>
                  <th>Verified</th>
                  <th>Joined</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {loading
                  ? [...Array(8)].map((_, i) => (
                      <tr key={i}>
                        {[...Array(11)].map((_, j) => (
                          <td key={j}><div className="skeleton" style={{ height: 14, borderRadius: 4, width: '80%' }} /></td>
                        ))}
                      </tr>
                    ))
                  : filtered.length === 0
                    ? <tr><td colSpan={11} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 48 }}>No drivers found</td></tr>
                    : filtered.map(d => (
                        <tr key={d.id} onClick={() => openDetail(d.id)}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <div style={{
                                width: 32, height: 32, borderRadius: 10,
                                background: d.user_type === 'ambulance_driver' ? 'var(--info-bg)' : 'var(--success-bg)',
                                color: d.user_type === 'ambulance_driver' ? 'var(--info)' : 'var(--success)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: 12, fontWeight: 700,
                              }}>
                                {d.name?.[0]?.toUpperCase()}
                              </div>
                              <div>
                                <div style={{ fontWeight: 600, color: 'var(--text)', fontSize: 13 }}>{d.name}</div>
                                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{d.email}</div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className={`badge ${d.user_type === 'ambulance_driver' ? 'badge-info' : 'badge-success'}`}>
                              {d.user_type === 'ambulance_driver' ? 'Ambulance' : 'Volunteer'}
                            </span>
                          </td>
                          <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{d.phone}</td>
                          <td style={{ fontSize: 12 }}>{d.license_number || '—'}</td>
                          <td style={{ fontSize: 12 }}>
                            {d.ambulance_number || d.vehicle_number || '—'}
                            {d.vehicle_type && <span style={{ color: 'var(--text-muted)' }}> ({d.vehicle_type})</span>}
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <Award size={13} color="var(--warning)" />
                              <span style={{ fontWeight: 700, color: 'var(--text)' }}>{d.missions_completed}</span>
                              <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>/{d.total_accepted}</span>
                            </div>
                          </td>
                          <td>
                            {d.total_accepted > 0
                              ? <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--success)' }}>
                                  {Math.round(d.missions_completed / d.total_accepted * 100)}%
                                </span>
                              : <span style={{ color: 'var(--text-disabled)', fontSize: 12 }}>—</span>
                            }
                          </td>
                          <td>
                            <span className={`badge ${d.is_available ? 'badge-success' : 'badge-default'}`}>
                              {d.is_available ? 'Available' : 'Busy'}
                            </span>
                          </td>
                          <td>
                            {d.is_verified
                              ? <CheckCircle size={16} color="var(--success)" />
                              : <Clock size={16} color="var(--text-muted)" />
                            }
                          </td>
                          <td style={{ fontSize: 11, color: 'var(--text-muted)' }}>{fmtDate(d.created_at)}</td>
                          <td><ChevronRight size={14} color="var(--text-muted)" /></td>
                        </tr>
                      ))
                }
              </tbody>
            </table>
          </div>
          {total > PAGE && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderTop: '1px solid var(--border-light)' }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Showing {page*PAGE+1}–{Math.min((page+1)*PAGE, total)} of {total}</span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-outline btn-sm" onClick={() => setPage(p => Math.max(0,p-1))} disabled={page===0}>Prev</button>
                <button className="btn btn-outline btn-sm" onClick={() => setPage(p => p+1)} disabled={(page+1)*PAGE>=total}>Next</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Driver detail modal */}
      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal" style={{ maxWidth: 700 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
              <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                {!detailLoading && selected.name && (
                  <div style={{
                    width: 52, height: 52, borderRadius: 14,
                    background: selected.user_type === 'ambulance_driver' ? 'var(--info-bg)' : 'var(--success-bg)',
                    color: selected.user_type === 'ambulance_driver' ? 'var(--info)' : 'var(--success)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 20, fontWeight: 800,
                  }}>{selected.name[0]?.toUpperCase()}</div>
                )}
                <div>
                  <h2 style={{ fontSize: 18, fontWeight: 700 }}>{selected.name || `Driver #${selected.id}`}</h2>
                  {selected.user_type && (
                    <span className={`badge ${selected.user_type === 'ambulance_driver' ? 'badge-info' : 'badge-success'}`} style={{ marginTop: 4 }}>
                      {selected.user_type.replace(/_/g, ' ')}
                    </span>
                  )}
                </div>
              </div>
              <button className="btn btn-ghost btn-icon" onClick={() => setSelected(null)}><X size={16} /></button>
            </div>

            {detailLoading ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[...Array(8)].map((_, i) => <div key={i} className="skeleton" style={{ height: 20, borderRadius: 4 }} />)}
              </div>
            ) : (
              <>
                <div className="grid-2" style={{ gap: 16, marginBottom: 24 }}>
                  <div style={{ background: 'var(--surface)', borderRadius: 10, padding: 16 }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>MISSIONS COMPLETED</div>
                    <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--success)' }}>
                      {(selected.missions || []).filter(m => m.status === 'completed').length}
                    </div>
                  </div>
                  <div style={{ background: 'var(--surface)', borderRadius: 10, padding: 16 }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>TOTAL ACCEPTED</div>
                    <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--info)' }}>
                      {(selected.missions || []).length}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
                  {[
                    ['Email', selected.email],
                    ['Phone', selected.phone],
                    ['License', selected.license_number],
                    ['Ambulance No.', selected.ambulance_number],
                    ['Vehicle', selected.vehicle_number ? `${selected.vehicle_number} (${selected.vehicle_type || ''})` : null],
                    ['Joined', fmtDate(selected.created_at)],
                  ].map(([label, val]) => val ? (
                    <div key={label} style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)', minWidth: 130 }}>{label}</span>
                      <span style={{ fontSize: 13, color: 'var(--text)', textAlign: 'right' }}>{val}</span>
                    </div>
                  ) : null)}
                </div>

                {/* Mission history */}
                {(selected.missions || []).length > 0 && (
                  <>
                    <hr className="divider" />
                    <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Recent Missions</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 280, overflowY: 'auto' }}>
                      {selected.missions.map(m => (
                        <div key={m.id} style={{
                          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                          padding: '10px 14px', background: 'var(--surface)', borderRadius: 10,
                        }}>
                          <div>
                            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)' }}>#{m.id} {m.region || ''}</div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{fmtDate(m.reported_at)}</div>
                          </div>
                          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                            <span className={`badge badge-${m.severity === 'critical' ? 'critical' : m.severity === 'high' ? 'high' : m.severity === 'medium' ? 'medium' : 'low'}`}>{m.severity}</span>
                            <span className={`badge badge-${m.status === 'completed' ? 'success' : m.status === 'in_progress' ? 'warning' : 'default'}`}>{(m.status||'').replace(/_/g,' ')}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}
