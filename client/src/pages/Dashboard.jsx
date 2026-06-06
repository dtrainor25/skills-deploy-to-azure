import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle, CheckCircle, Clock, Wrench, DollarSign,
  Activity, ChevronRight, Edit2, Check, X
} from 'lucide-react'

function StatusBadge ({ status }) {
  const map = {
    overdue: { cls: 'badge-overdue', label: 'Overdue' },
    urgent: { cls: 'badge-urgent', label: 'Due Soon' },
    upcoming: { cls: 'badge-upcoming', label: 'Upcoming' },
    ok: { cls: 'badge-ok', label: 'OK' },
  }
  const { cls, label } = map[status] || map.ok
  return <span className={cls}>{label}</span>
}

function MilesDisplay ({ milesUntilDue }) {
  if (milesUntilDue === null || milesUntilDue === undefined) return <span className="text-slate-400">—</span>
  const abs = Math.abs(milesUntilDue)
  const sign = milesUntilDue < 0 ? '-' : '+'
  const color = milesUntilDue < 0 ? 'text-red-600' : milesUntilDue < 1000 ? 'text-amber-600' : 'text-slate-600'
  return <span className={`font-medium ${color}`}>{sign}{abs.toLocaleString()} mi</span>
}

function formatDate (d) {
  if (!d) return '—'
  return new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function formatCurrency (n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(n || 0)
}

export default function Dashboard () {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editingMileage, setEditingMileage] = useState(false)
  const [mileageInput, setMileageInput] = useState('')

  async function load () {
    try {
      const res = await fetch('/api/maintenance/dashboard')
      const json = await res.json()
      setData(json)
      setMileageInput(String(json.vehicle.current_mileage))
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  async function saveMileage () {
    const val = parseInt(mileageInput)
    if (isNaN(val) || val < 0) return
    await fetch('/api/vehicle', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ current_mileage: val }),
    })
    setEditingMileage(false)
    load()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-slate-400">Loading...</div>
      </div>
    )
  }

  const { vehicle, alerts, upcoming, recentServices, totalSpent, serviceCount } = data

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">2021 Volvo XC60 T8 Recharge — personal maintenance tracker</p>
      </div>

      {/* Vehicle stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card col-span-2 sm:col-span-1">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-xs text-slate-500 font-medium uppercase tracking-wide">Current Mileage</div>
              {editingMileage ? (
                <div className="flex items-center gap-2 mt-2">
                  <input
                    type="number"
                    className="form-input w-28 py-1"
                    value={mileageInput}
                    onChange={e => setMileageInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') saveMileage(); if (e.key === 'Escape') setEditingMileage(false) }}
                    autoFocus
                  />
                  <button onClick={saveMileage} className="text-green-600 hover:text-green-700"><Check size={16} /></button>
                  <button onClick={() => setEditingMileage(false)} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
                </div>
              ) : (
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-2xl font-bold text-slate-900">{vehicle.current_mileage.toLocaleString()}</span>
                  <span className="text-sm text-slate-400">mi</span>
                  <button
                    onClick={() => setEditingMileage(true)}
                    className="text-slate-300 hover:text-blue-600 transition-colors ml-1"
                    title="Edit mileage"
                  >
                    <Edit2 size={13} />
                  </button>
                </div>
              )}
            </div>
            <Activity size={20} className="text-blue-400 mt-1" />
          </div>
        </div>

        <div className="card">
          <div className="text-xs text-slate-500 font-medium uppercase tracking-wide">Total Services</div>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-bold text-slate-900">{serviceCount}</span>
          </div>
          <Wrench size={16} className="text-slate-300 mt-2" />
        </div>

        <div className="card">
          <div className="text-xs text-slate-500 font-medium uppercase tracking-wide">Total Spent</div>
          <div className="text-2xl font-bold text-slate-900 mt-1">{formatCurrency(totalSpent)}</div>
          <DollarSign size={16} className="text-slate-300 mt-2" />
        </div>

        <div className="card">
          <div className="text-xs text-slate-500 font-medium uppercase tracking-wide">Alerts</div>
          <div className="text-2xl font-bold mt-1">
            <span className={alerts.length > 0 ? 'text-red-600' : 'text-green-600'}>{alerts.length}</span>
          </div>
          {alerts.length > 0
            ? <AlertTriangle size={16} className="text-red-400 mt-2" />
            : <CheckCircle size={16} className="text-green-400 mt-2" />}
        </div>
      </div>

      {/* Alerts */}
      {alerts.length > 0 && (
        <div className="space-y-2">
          {alerts.map(item => (
            <div
              key={item.id}
              className={`flex items-start gap-3 px-4 py-3 rounded-xl border ${
                item.status === 'overdue'
                  ? 'bg-red-50 border-red-200'
                  : 'bg-amber-50 border-amber-200'
              }`}
            >
              <AlertTriangle
                size={18}
                className={`flex-shrink-0 mt-0.5 ${item.status === 'overdue' ? 'text-red-500' : 'text-amber-500'}`}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-sm text-slate-800">{item.name}</span>
                  <StatusBadge status={item.status} />
                  {item.is_phev_specific === 1 && (
                    <span className="text-xs px-1.5 py-0.5 bg-purple-100 text-purple-700 rounded font-medium">PHEV</span>
                  )}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {item.milesUntilDue !== null && (
                    <span>
                      {item.milesUntilDue < 0
                        ? `${Math.abs(item.milesUntilDue).toLocaleString()} miles overdue`
                        : `${item.milesUntilDue.toLocaleString()} miles remaining`}
                    </span>
                  )}
                  {item.milesUntilDue !== null && item.nextDate && <span> · </span>}
                  {item.nextDate && <span>Due {formatDate(item.nextDate)}</span>}
                  {item.notes ? <span className="ml-2 text-slate-400">· {item.notes}</span> : null}
                </div>
              </div>
              <Link to="/schedule" className="text-slate-400 hover:text-blue-600 flex-shrink-0">
                <ChevronRight size={16} />
              </Link>
            </div>
          ))}
        </div>
      )}

      {alerts.length === 0 && (
        <div className="flex items-center gap-3 px-4 py-3 bg-green-50 border border-green-200 rounded-xl">
          <CheckCircle size={18} className="text-green-500" />
          <span className="text-sm font-medium text-green-800">All maintenance is up to date — great job!</span>
        </div>
      )}

      {/* Upcoming maintenance */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-slate-900">Upcoming Maintenance</h2>
          <Link to="/schedule" className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">
            View all <ChevronRight size={14} />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="text-left pb-2 text-xs font-medium text-slate-400 uppercase tracking-wide">Service</th>
                <th className="text-left pb-2 text-xs font-medium text-slate-400 uppercase tracking-wide hidden sm:table-cell">Last Done</th>
                <th className="text-left pb-2 text-xs font-medium text-slate-400 uppercase tracking-wide">Next Due</th>
                <th className="text-left pb-2 text-xs font-medium text-slate-400 uppercase tracking-wide">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {upcoming.map(item => (
                <tr key={item.id} className="hover:bg-slate-50/50">
                  <td className="py-2.5 pr-4">
                    <div className="font-medium text-slate-800">{item.name}</div>
                    <div className="text-xs text-slate-400">{item.category}</div>
                  </td>
                  <td className="py-2.5 pr-4 text-slate-500 hidden sm:table-cell">
                    {item.last_date ? formatDate(item.last_date) : '—'}
                    {item.last_mileage ? <div className="text-xs text-slate-400">{item.last_mileage.toLocaleString()} mi</div> : null}
                  </td>
                  <td className="py-2.5 pr-4">
                    {item.nextMileage ? <div className="text-slate-700">{item.nextMileage.toLocaleString()} mi</div> : null}
                    {item.nextDate ? <div className="text-xs text-slate-400">{formatDate(item.nextDate)}</div> : null}
                    {!item.nextMileage && !item.nextDate ? <span className="text-slate-400">—</span> : null}
                  </td>
                  <td className="py-2.5">
                    <div className="flex flex-col gap-1">
                      <StatusBadge status={item.status} />
                      {item.milesUntilDue !== null && (
                        <MilesDisplay milesUntilDue={item.milesUntilDue} />
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent services */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-slate-900">Recent Services</h2>
          <Link to="/history" className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">
            View all <ChevronRight size={14} />
          </Link>
        </div>
        <div className="space-y-3">
          {recentServices.map(s => (
            <div key={s.id} className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0">
                <Wrench size={14} className="text-blue-500" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-slate-800 truncate">{s.service_type}</div>
                <div className="text-xs text-slate-400">
                  {formatDate(s.date)} · {s.mileage.toLocaleString()} mi
                  {s.shop_name ? ` · ${s.shop_name}` : ''}
                </div>
              </div>
              {s.cost > 0 && (
                <div className="text-sm font-medium text-slate-600 flex-shrink-0">{formatCurrency(s.cost)}</div>
              )}
            </div>
          ))}
        </div>
        <div className="mt-4 pt-4 border-t border-slate-100">
          <Link to="/add" className="btn-primary text-sm w-full justify-center">
            <Wrench size={15} />
            Log New Service
          </Link>
        </div>
      </div>
    </div>
  )
}
