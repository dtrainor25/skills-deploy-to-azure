import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { PlusCircle, CheckCircle } from 'lucide-react'

const SERVICE_TYPES = [
  'Oil & Filter Change',
  'Cabin Air Filter',
  'Engine Air Filter',
  'Tire Rotation',
  'Tire Replacement',
  'Wheel Alignment',
  'Brake Pad Replacement',
  'Brake Fluid Flush',
  'Brake Pads Inspection',
  'Spark Plugs',
  'Drive Belt Inspection',
  'Coolant Flush',
  '12V Battery Replacement',
  '12V Battery Test',
  'HV Battery Inspection',
  'Haldex AWD Fluid',
  'Automatic Transmission Fluid',
  'Rear Differential Fluid',
  'Wiper Blades',
  'Multi-Point Inspection',
  'Wheel Alignment',
  'AC / HVAC Service',
  'Charge Port & Cable',
  'Electric Motor Coolant',
  'Fuel System Service',
  'Other',
]

const today = new Date().toISOString().split('T')[0]

const EMPTY = {
  date: today,
  mileage: '',
  service_type: '',
  customType: '',
  cost: '',
  shop_name: '',
  notes: '',
}

export default function AddService () {
  const navigate = useNavigate()
  const [form, setForm] = useState(EMPTY)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const [currentMileage, setCurrentMileage] = useState(null)

  useEffect(() => {
    fetch('/api/vehicle')
      .then(r => r.json())
      .then(v => {
        setCurrentMileage(v.current_mileage)
        setForm(f => ({ ...f, mileage: String(v.current_mileage) }))
      })
      .catch(() => {})
  }, [])

  function set (field, value) {
    setForm(f => ({ ...f, [field]: value }))
    setError('')
  }

  async function handleSubmit (e) {
    e.preventDefault()
    setError('')

    const serviceType = form.service_type === 'Other' ? form.customType.trim() : form.service_type
    if (!serviceType) return setError('Service type is required')
    if (!form.date) return setError('Date is required')
    if (!form.mileage || isNaN(form.mileage)) return setError('Valid mileage is required')

    setSubmitting(true)
    try {
      const res = await fetch('/api/services', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: form.date,
          mileage: parseInt(form.mileage),
          service_type: serviceType,
          cost: parseFloat(form.cost) || 0,
          shop_name: form.shop_name.trim(),
          notes: form.notes.trim(),
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to save')
      setSuccess(true)
      setTimeout(() => navigate('/history'), 1200)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (success) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <CheckCircle size={40} className="text-green-500 mx-auto mb-3" />
          <div className="text-lg font-semibold text-slate-800">Service logged!</div>
          <div className="text-sm text-slate-500">Redirecting to history…</div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Log a Service</h1>
        <p className="text-slate-500 text-sm mt-1">Record a completed maintenance item for your Volvo XC60 T8.</p>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-5">
        {/* Date + Mileage */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="form-label">Date <span className="text-red-400">*</span></label>
            <input
              type="date"
              className="form-input"
              value={form.date}
              onChange={e => set('date', e.target.value)}
              required
            />
          </div>
          <div>
            <label className="form-label">
              Mileage <span className="text-red-400">*</span>
              {currentMileage && (
                <span className="ml-1 text-slate-400 font-normal">(current: {currentMileage.toLocaleString()})</span>
              )}
            </label>
            <input
              type="number"
              className="form-input"
              placeholder="e.g. 56000"
              value={form.mileage}
              onChange={e => set('mileage', e.target.value)}
              min={0}
              required
            />
          </div>
        </div>

        {/* Service type */}
        <div>
          <label className="form-label">Service Type <span className="text-red-400">*</span></label>
          <select
            className="form-select"
            value={form.service_type}
            onChange={e => set('service_type', e.target.value)}
            required
          >
            <option value="">— Select a service —</option>
            {SERVICE_TYPES.map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        {form.service_type === 'Other' && (
          <div>
            <label className="form-label">Custom Service Name <span className="text-red-400">*</span></label>
            <input
              type="text"
              className="form-input"
              placeholder="Describe the service performed"
              value={form.customType}
              onChange={e => set('customType', e.target.value)}
            />
          </div>
        )}

        {/* Cost + Shop */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="form-label">Cost</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">$</span>
              <input
                type="number"
                className="form-input pl-7"
                placeholder="0.00"
                value={form.cost}
                onChange={e => set('cost', e.target.value)}
                min={0}
                step="0.01"
              />
            </div>
          </div>
          <div>
            <label className="form-label">Shop / Location</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Volvo Cars Tysons"
              value={form.shop_name}
              onChange={e => set('shop_name', e.target.value)}
            />
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="form-label">Notes</label>
          <textarea
            className="form-input resize-none"
            rows={3}
            placeholder="Any details about the service, parts used, observations…"
            value={form.notes}
            onChange={e => set('notes', e.target.value)}
          />
        </div>

        {error && (
          <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        <div className="flex items-center gap-3 pt-1">
          <button type="submit" className="btn-primary" disabled={submitting}>
            <PlusCircle size={16} />
            {submitting ? 'Saving…' : 'Save Service Record'}
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => navigate('/history')}
            disabled={submitting}
          >
            Cancel
          </button>
        </div>
      </form>

      {/* Batch import note */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-800">
        <div className="font-medium mb-1">Batch import</div>
        <p className="text-blue-700">
          To import multiple records at once, <code className="bg-blue-100 px-1 rounded text-xs">POST</code> a JSON array to{' '}
          <code className="bg-blue-100 px-1 rounded text-xs">/api/services</code> with objects containing{' '}
          <code className="bg-blue-100 px-1 rounded text-xs">date</code>,{' '}
          <code className="bg-blue-100 px-1 rounded text-xs">mileage</code>, and{' '}
          <code className="bg-blue-100 px-1 rounded text-xs">service_type</code> fields.
        </p>
      </div>
    </div>
  )
}
