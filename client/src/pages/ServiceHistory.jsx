import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Trash2, PlusCircle, Search, DollarSign, Wrench, Calendar } from 'lucide-react'

function formatDate (d) {
  if (!d) return '—'
  return new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function formatCurrency (n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(n || 0)
}

export default function ServiceHistory () {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [deleteId, setDeleteId] = useState(null)

  async function load () {
    try {
      const res = await fetch('/api/services')
      const json = await res.json()
      setRecords(json)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  async function handleDelete (id) {
    if (!window.confirm('Delete this service record?')) return
    await fetch(`/api/services/${id}`, { method: 'DELETE' })
    setRecords(r => r.filter(s => s.id !== id))
  }

  const filtered = records.filter(r =>
    !search ||
    r.service_type.toLowerCase().includes(search.toLowerCase()) ||
    (r.shop_name && r.shop_name.toLowerCase().includes(search.toLowerCase())) ||
    (r.notes && r.notes.toLowerCase().includes(search.toLowerCase()))
  )

  const totalSpent = filtered.reduce((acc, r) => acc + (r.cost || 0), 0)
  const serviceYears = [...new Set(filtered.map(r => r.date?.slice(0, 4)))].sort().reverse()

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-slate-400">Loading...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Service History</h1>
          <p className="text-slate-500 text-sm mt-1">{records.length} records · {formatCurrency(records.reduce((a, r) => a + (r.cost || 0), 0))} total</p>
        </div>
        <Link to="/add" className="btn-primary">
          <PlusCircle size={16} />
          Log Service
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card text-center py-4">
          <Wrench size={18} className="text-blue-400 mx-auto mb-1" />
          <div className="text-2xl font-bold text-slate-900">{records.length}</div>
          <div className="text-xs text-slate-400 mt-0.5">Total Services</div>
        </div>
        <div className="card text-center py-4">
          <DollarSign size={18} className="text-green-400 mx-auto mb-1" />
          <div className="text-2xl font-bold text-slate-900">{formatCurrency(records.reduce((a, r) => a + (r.cost || 0), 0))}</div>
          <div className="text-xs text-slate-400 mt-0.5">Total Spent</div>
        </div>
        <div className="card text-center py-4">
          <Calendar size={18} className="text-purple-400 mx-auto mb-1" />
          <div className="text-2xl font-bold text-slate-900">{records[0] ? formatDate(records[0].date) : '—'}</div>
          <div className="text-xs text-slate-400 mt-0.5">Last Service</div>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search services, shops, notes…"
          className="form-input pl-9"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Date</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Mileage</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Service</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide hidden md:table-cell">Shop</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide hidden lg:table-cell">Notes</th>
                <th className="text-right px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Cost</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-slate-400">No records found</td>
                </tr>
              ) : (
                filtered.map(r => (
                  <tr key={r.id} className="hover:bg-slate-50 group">
                    <td className="px-4 py-3 whitespace-nowrap text-slate-600">{formatDate(r.date)}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-slate-600">{r.mileage.toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <span className="font-medium text-slate-800">{r.service_type}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-500 hidden md:table-cell">{r.shop_name || '—'}</td>
                    <td className="px-4 py-3 text-slate-400 max-w-xs truncate hidden lg:table-cell">{r.notes || '—'}</td>
                    <td className="px-4 py-3 text-right whitespace-nowrap font-medium text-slate-700">
                      {r.cost > 0 ? formatCurrency(r.cost) : <span className="text-slate-300">—</span>}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleDelete(r.id)}
                        className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500 transition-all"
                        title="Delete"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {filtered.length > 0 && (
              <tfoot className="bg-slate-50 border-t border-slate-200">
                <tr>
                  <td colSpan={5} className="px-4 py-2 text-xs text-slate-500">
                    {filtered.length} record{filtered.length !== 1 ? 's' : ''}
                    {search ? ` matching "${search}"` : ''}
                  </td>
                  <td className="px-4 py-2 text-right text-xs font-semibold text-slate-700">
                    {formatCurrency(totalSpent)}
                  </td>
                  <td></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  )
}
