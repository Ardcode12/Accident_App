import { useState, useEffect, useCallback } from 'react'
import { format, parseISO } from 'date-fns'
import Header from '../components/Header'
import { adminApi } from '../services/api'
import { Search, Filter, X, MapPin, Clock, ChevronRight, Server } from 'lucide-react'
import AccidentMap from '../components/AccidentMap'

const SEVERITY_COLORS = { low: 'low', medium: 'medium', high: 'high', critical: 'critical' }
const STATUS_COLORS = {
  pending: 'default', alerted: 'warning', accepted: 'info',
  in_progress: 'warning', completed: 'success', cancelled: 'error'
}

function SevBadge({ v }) {
  return <span className={`badge badge-${SEVERITY_COLORS[v] || 'default'}`}>{v}</span>
}
function StatusBadge({ v }) {
  return <span className={`badge badge-${STATUS_COLORS[v] || 'default'}`}>{(v || '').replace(/_/g, ' ')}</span>
}

function fmtDate(d) {
  try { return format(parseISO(d), 'dd MMM yy, HH:mm') } catch { return d || '—' }
}

export default function AccidentsPage() {
  const [accidents, setAccidents] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)

  const [filters, setFilters] = useState({ severity: '', acc_status: '', region: '', days: '' })
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const PAGE = 30

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = { limit: PAGE, offset: page * PAGE }
      if (filters.severity) params.severity = filters.severity
      if (filters.acc_status) params.acc_status = filters.acc_status
      if (filters.region) params.region = filters.region
      if (filters.days) params.days = filters.days
      if (search) params.search = search
      const res = await adminApi.getAccidents(params)
      setAccidents(res.data.accidents || [])
      setTotal(res.data.total || 0)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [filters, page, search])

  useEffect(() => { load() }, [load])

  const openDetail = async (id) => {
    setDetailLoading(true)
    setSelected({ id })
    try {
      const res = await adminApi.getAccident(id)
      setSelected(res.data)
    } catch (e) { console.error(e) }
    finally { setDetailLoading(false) }
  }

  const filtered = accidents

  return (
    <>
      <Header title="Accidents" subtitle={`${total} total records`} onRefresh={load} isLoading={loading} />
      <div className="page-content">
        {/* Filters */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            {/* Search */}
            <div style={{ position: 'relative', flex: '1', minWidth: 200 }}>
              <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input className="input" placeholder="Search by region, address, ID…" value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 36 }} />
            </div>

            <select className="input select" style={{ maxWidth: 150 }} value={filters.severity}
              onChange={e => setFilters(f => ({ ...f, severity: e.target.value }))}>
              <option value="">All Severity</option>
              {['low','medium','high','critical'].map(s => <option key={s} value={s}>{s}</option>)}
            </select>

            <select className="input select" style={{ maxWidth: 160 }} value={filters.acc_status}
              onChange={e => setFilters(f => ({ ...f, acc_status: e.target.value }))}>
              <option value="">All Status</option>
              {['pending','alerted','accepted','in_progress','completed','cancelled'].map(s =>
                <option key={s} value={s}>{s.replace(/_/g,' ')}</option>
              )}
            </select>

            <select className="input select" style={{ maxWidth: 140 }} value={filters.days}
              onChange={e => setFilters(f => ({ ...f, days: e.target.value }))}>
              <option value="">All Time</option>
              {[7,14,30,90].map(d => <option key={d} value={d}>Last {d} days</option>)}
            </select>

            {Object.values(filters).some(Boolean) && (
              <button className="btn btn-ghost btn-sm" onClick={() => setFilters({ severity: '', acc_status: '', region: '', days: '' })}>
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
                  <th>ID</th>
                  <th>Region</th>
                  <th>Address</th>
                  <th>Severity</th>
                  <th>Status</th>
                  <th>Source</th>
                  <th>Reported</th>
                  <th>Hospital</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {loading
                  ? [...Array(8)].map((_, i) => (
                      <tr key={i}>
                        {[...Array(9)].map((_, j) => (
                          <td key={j}><div className="skeleton" style={{ height: 16, borderRadius: 4, width: '80%' }} /></td>
                        ))}
                      </tr>
                    ))
                  : filtered.length === 0
                    ? <tr><td colSpan={9} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 48 }}>No accidents found</td></tr>
                    : filtered.map(a => (
                        <tr key={a.id} onClick={() => openDetail(a.id)}>
                          <td style={{ fontWeight: 700, color: 'var(--text)', fontSize: 12 }}>#{a.id}</td>
                          <td>
                            {a.district_name
                              ? <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={12} />{a.district_name}</span>
                              : <span style={{ color: 'var(--text-disabled)' }}>—</span>}
                          </td>
                          <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {a.locality || a.location_address || `${a.location_lat?.toFixed(4)}, ${a.location_lng?.toFixed(4)}`}
                          </td>
                          <td><SevBadge v={a.severity} /></td>
                          <td><StatusBadge v={a.status} /></td>
                          <td>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                              <Server size={12} color="var(--text-muted)" />
                              {a.detection_source || '—'}
                            </span>
                          </td>
                          <td style={{ whiteSpace: 'nowrap' }}>
                            {a.reported_at ? fmtDate(a.reported_at) : '—'}
                          </td>
                          <td style={{ maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {a.hospital_name || '—'}
                          </td>
                          <td><ChevronRight size={14} color="var(--text-muted)" /></td>
                        </tr>
                      ))
                }
              </tbody>
            </table>
          </div>
          {/* Pagination */}
          {total > PAGE && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderTop: '1px solid var(--border-light)' }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Showing {page * PAGE + 1}–{Math.min((page + 1) * PAGE, total)} of {total}
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-outline btn-sm" onClick={() => setPage(p => Math.max(0, p-1))} disabled={page === 0}>Prev</button>
                <button className="btn btn-outline btn-sm" onClick={() => setPage(p => p + 1)} disabled={(page+1)*PAGE >= total}>Next</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Detail Modal */}
      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
              <div>
                <h2 style={{ fontSize: 18, fontWeight: 700 }}>Accident #{selected.id}</h2>
                {selected.district_name && <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}><MapPin size={11} style={{ display: 'inline' }} /> {selected.district_name} · {selected.district_name_ta}</p>}
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                {selected.severity && <SevBadge v={selected.severity} />}
                {selected.status && <StatusBadge v={selected.status} />}
                <button className="btn btn-ghost btn-icon" onClick={() => setSelected(null)}><X size={16} /></button>
              </div>
            </div>

            {detailLoading ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[...Array(6)].map((_, i) => <div key={i} className="skeleton" style={{ height: 20, borderRadius: 4 }} />)}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <AccidentMap accident={selected} />
                <DetailRow label="Address" value={selected.location_address} />
                <DetailRow label="Locality" value={selected.locality} />
                <DetailRow label="District" value={selected.district_name ? `${selected.district_name} · ${selected.district_name_ta || ''}` : null} />
                <DetailRow label="State" value={selected.state_name} />
                <DetailRow label="Coordinates" value={`${selected.location_lat}, ${selected.location_lng}`} />
                <DetailRow label="Location Status" value={(selected.geocode_status || '').replace(/_/g, ' ')} />
                <a className="btn btn-outline btn-sm" style={{ alignSelf: 'flex-start' }} target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/?mlat=${selected.location_lat}&mlon=${selected.location_lng}#map=16/${selected.location_lat}/${selected.location_lng}`}>
                  <MapPin size={14} /> Open in OpenStreetMap
                </a>
                <DetailRow label="Detection Source" value={selected.detection_source} />
                <DetailRow label="ML Confidence" value={selected.ml_confidence ? `${(selected.ml_confidence * 100).toFixed(1)}%` : null} />
                <DetailRow label="Device ID" value={selected.device_id} />
                <DetailRow label="Description" value={selected.description} />
                <hr className="divider" />
                <DetailRow label="Reported At" value={fmtDate(selected.reported_at)} />
                <DetailRow label="Accepted At" value={fmtDate(selected.accepted_at)} />
                <DetailRow label="Picked Up At" value={fmtDate(selected.picked_up_at)} />
                <DetailRow label="Transported At" value={fmtDate(selected.transported_at)} />
                <DetailRow label="Completed At" value={fmtDate(selected.completed_at)} />
                {selected.responder && (
                  <>
                    <hr className="divider" />
                    <div>
                      <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Responder</span>
                      <div style={{ marginTop: 8, padding: 14, background: 'var(--surface)', borderRadius: 10 }}>
                        <div style={{ fontWeight: 600, color: 'var(--text)' }}>{selected.responder.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{selected.responder.user_type} · {selected.responder.phone}</div>
                        {selected.responder.ambulance_number && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Amb: {selected.responder.ambulance_number}</div>}
                      </div>
                    </div>
                  </>
                )}
                {selected.hospital_name && (
                  <>
                    <hr className="divider" />
                    <DetailRow label="Hospital" value={selected.hospital_name} />
                    <DetailRow label="Hospital Address" value={selected.hospital_address} />
                  </>
                )}
                <DetailRow label="Alert Waves" value={`Wave ${selected.cascade_wave}`} />
                <DetailRow label="Ambulances Alerted" value={selected.ambulance_alert_sent} />
                <DetailRow label="Volunteers Alerted" value={selected.volunteer_alert_sent} />
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}

function DetailRow({ label, value }) {
  if (!value && value !== 0) return null
  return (
    <div style={{ display: 'flex', gap: 16, justifyContent: 'space-between' }}>
      <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500, flexShrink: 0, minWidth: 140 }}>{label}</span>
      <span style={{ fontSize: 13, color: 'var(--text)', textAlign: 'right' }}>{String(value)}</span>
    </div>
  )
}
