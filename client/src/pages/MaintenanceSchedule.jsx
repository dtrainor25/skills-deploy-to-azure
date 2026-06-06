import React, { useEffect, useState } from 'react'
import { CheckCircle, AlertTriangle, Clock, Edit2, Check, X, Zap } from 'lucide-react'

function StatusBadge ({ status }) {
  const map = {
    overdue: { cls: 'badge-overdue', label: 'Overdue', icon: AlertTriangle },
    urgent: { cls: 'badge-urgent', label: 'Due Soon', icon: Clock },
    upcoming: { cls: 'badge-upcoming', label: 'Upcoming', icon: Clock },
    ok: { cls: 'badge-ok', label: 'OK', icon: CheckCircle },
  }
  const { cls, label, icon: Icon } = map[status] || map.ok
  return (
    <span className={cls}>
      <Icon size={11} />
      {label}
    </span>
  )
}

function formatDate (d) {
  if (!d) return '—'
  return new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function intervalLabel (miles, months) {
  const parts = []
  if (miles) parts.push(`every ${miles.toLocaleString()} mi`)
  if (months) parts.push(`every ${months} mo`)
  return parts.join(' / ') || '—'
}

const CATEGORIES = ['All', 'Engine', 'Filters', 'Brakes', 'Tires', 'Drivetrain', 'Cooling', 'Electrical', 'Exterior', 'HVAC', 'PHEV System', 'General']

function EditModal ({ item, onSave, onClose }) {
  const [mileage, setMileage] = useState(item.last_mileage != null ? String(item.last_mileage) : '')
  const [date, setDate] = useState(item.last_date || '')
  const [notes, setNotes] = useState(item.notes || '')
  const [saving, setSaving] = useState(false)

  async function save () {
    setSaving(true)
    try {
      const res = await fetch(`/api/maintenance/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          last_mileage: mileage ? parseInt(mileage) : null,
          last_date: date || null,
          notes,
        }),
      })
      const updated = await res.json()
      onSave(updated)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4" onClick={e => e.stopPropagation()}>
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-semibold text-slate-900">{item.name}</h3>
            <p className="text-sm text-slate-500 mt-0.5">Update last performed</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="form-label">Mileage</label>
            <input
              type="number"
              className="form-input"
              placeholder="e.g. 56000"
              value={mileage}
              onChange={e => setMileage(e.target.value)}
              min={0}
            />
          </div>
          <div>
            <label className="form-label">Date</label>
            <input
              type="date"
              className="form-input"
              value={date}
              onChange={e => setDate(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="form-label">Notes</label>
          <textarea
            className="form-input resize-none"
            rows={2}
            value={notes}
            onChange={e => setNotes(e.target.value)}
          />
        </div>

        <div className="flex gap-2 pt-1">
          <button onClick={save} disabled={saving} className="btn-primary flex-1 justify-center">
            <Check size={15} />
            {saving ? 'Saving…' : 'Save'}
          </button>
          <button onClick={onClose} className="btn-secondary">Cancel</button>
        </div>
      </div>
    </div>
  )
}

export default function MaintenanceSchedule () {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState('All')
  const [editing, setEditing] = useState(null)
  const [currentMileage, setCurrentMileage] = useState(null)

  async function load () {
    try {
      const [mRes, vRes] = await Promise.all([
        fetch('/api/maintenance'),
        fetch('/api/vehicle'),
      ])
      const [mData, vData] = await Promise.all([mRes.json(), vRes.json()])
      setItems(mData)
      setCurrentMileage(vData.current_mileage)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  function handleSave (updated) {
    setItems(prev => prev.map(i => i.id === updated.id ? updated : i))
    setEditing(null)
  }

  const filtered = category === 'All' ? items : items.filter(i => i.category === category)

  const statusOrder = { overdue: 0, urgent: 1, upcoming: 2, ok: 3 }
  const sorted = [...filtered].sort((a, b) => {
    const sd = statusOrder[a.status] - statusOrder[b.status]
    if (sd !== 0) return sd
    return (a.milesUntilDue ?? 9999) - (b.milesUntilDue ?? 9999)
  })

  const counts = {
    overdue: items.filter(i => i.status === 'overdue').length,
    urgent: items.filter(i => i.status === 'urgent').length,
    upcoming: items.filter(i => i.status === 'upcoming').length,
    ok: items.filter(i => i.status === 'ok').length,
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-slate-400">Loading…</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Maintenance Schedule</h1>
        <p className="text-slate-500 text-sm mt-1">
          2021 Volvo XC60 T8 Recharge — manufacturer-based intervals
          {currentMileage && <span> · current mileage: <strong>{currentMileage.toLocaleString()} mi</strong></span>}
        </p>
      </div>

      {/* Status summary */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { key: 'overdue', label: 'Overdue', color: 'text-red-600', bg: 'bg-red-50 border-red-200' },
          { key: 'urgent', label: 'Due Soon', color: 'text-amber-600', bg: 'bg-amber-50 border-amber-200' },
          { key: 'upcoming', label: 'Upcoming', color: 'text-blue-600', bg: 'bg-blue-50 border-blue-200' },
          { key: 'ok', label: 'OK', color: 'text-green-600', bg: 'bg-green-50 border-green-200' },
        ].map(({ key, label, color, bg }) => (
          <div key={key} className={`rounded-xl border p-3 text-center ${bg} cursor-pointer`} onClick={() => setCategory('All')}>
            <div className={`text-2xl font-bold ${color}`}>{counts[key]}</div>
            <div className="text-xs text-slate-500 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Category filter */}
      <div className="flex gap-2 flex-wrap">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              category === cat
                ? 'bg-blue-700 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:border-blue-300 hover:text-blue-700'
            }`}
          >
            {cat}
            {cat === 'PHEV System' && (
              <Zap size={10} className="inline ml-1 mb-0.5" />
            )}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Service</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide hidden sm:table-cell">Interval</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide hidden md:table-cell">Last Done</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Next Due</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sorted.map(item => (
                <tr key={item.id} className="hover:bg-slate-50 group">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-slate-800">{item.name}</span>
                      {item.is_phev_specific === 1 && (
                        <span className="text-xs px-1.5 py-0.5 bg-purple-100 text-purple-700 rounded font-medium flex items-center gap-0.5">
                          <Zap size={9} />PHEV
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">{item.category}</div>
                    {item.notes && (
                      <div className="text-xs text-slate-400 mt-0.5 max-w-xs truncate">{item.notes}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-500 hidden sm:table-cell text-xs">
                    {intervalLabel(item.interval_miles, item.interval_months)}
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    {item.last_date ? (
                      <div>
                        <div className="text-slate-600">{formatDate(item.last_date)}</div>
                        {item.last_mileage && (
                          <div className="text-xs text-slate-400">{item.last_mileage.toLocaleString()} mi</div>
                        )}
                      </div>
                    ) : (
                      <span className="text-slate-300 italic text-xs">Never recorded</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {item.nextMileage ? (
                      <div>
                        <div className="text-slate-700 font-medium">{item.nextMileage.toLocaleString()} mi</div>
                        {item.nextDate && (
                          <div className="text-xs text-slate-400">{formatDate(item.nextDate)}</div>
                        )}
                      </div>
                    ) : item.nextDate ? (
                      <div className="text-slate-700">{formatDate(item.nextDate)}</div>
                    ) : (
                      <span className="text-slate-300">—</span>
                    )}
                    {item.milesUntilDue !== null && item.milesUntilDue !== undefined && (
                      <div className={`text-xs font-medium mt-0.5 ${
                        item.milesUntilDue < 0 ? 'text-red-600' :
                        item.milesUntilDue < 1000 ? 'text-amber-600' : 'text-slate-400'
                      }`}>
                        {item.milesUntilDue < 0
                          ? `${Math.abs(item.milesUntilDue).toLocaleString()} mi overdue`
                          : `${item.milesUntilDue.toLocaleString()} mi away`}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={item.status} />
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setEditing(item)}
                      className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-blue-600 transition-all"
                      title="Update last performed"
                    >
                      <Edit2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <EditModal item={editing} onSave={handleSave} onClose={() => setEditing(null)} />
      )}
    </div>
  )
}
