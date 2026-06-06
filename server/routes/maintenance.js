const express = require('express')
const db = require('../db')

const router = express.Router()

function computeStatus (item, currentMileage) {
  let nextMileage = null
  let nextDate = null
  let milesUntilDue = null
  let daysUntilDue = null

  if (item.interval_miles) {
    nextMileage = (item.last_mileage || 0) + item.interval_miles
    milesUntilDue = nextMileage - currentMileage
  }

  if (item.interval_months && item.last_date) {
    const last = new Date(item.last_date)
    const next = new Date(last)
    next.setMonth(next.getMonth() + item.interval_months)
    nextDate = next.toISOString().split('T')[0]
    daysUntilDue = Math.ceil((next - new Date()) / (1000 * 60 * 60 * 24))
  }

  const priority = { overdue: 4, urgent: 3, upcoming: 2, ok: 1 }

  function mileStatus () {
    if (milesUntilDue === null) return 'ok'
    if (milesUntilDue <= 0) return 'overdue'
    if (milesUntilDue <= 1000) return 'urgent'
    if (milesUntilDue <= 3000) return 'upcoming'
    return 'ok'
  }

  function dateStatus () {
    if (daysUntilDue === null) return 'ok'
    if (daysUntilDue <= 0) return 'overdue'
    if (daysUntilDue <= 30) return 'urgent'
    if (daysUntilDue <= 90) return 'upcoming'
    return 'ok'
  }

  const ms = mileStatus()
  const ds = dateStatus()
  const status = priority[ms] >= priority[ds] ? ms : ds

  return { status, nextMileage, nextDate, milesUntilDue, daysUntilDue }
}

router.get('/', (req, res) => {
  const vehicle = db.prepare('SELECT current_mileage FROM vehicle_info WHERE id = 1').get()
  const items = db.prepare('SELECT * FROM maintenance_items ORDER BY category, name').all()

  const enriched = items.map(item => ({
    ...item,
    ...computeStatus(item, vehicle.current_mileage),
  }))

  res.json(enriched)
})

router.put('/:id', (req, res) => {
  const { id } = req.params
  const { last_mileage, last_date, notes } = req.body

  const item = db.prepare('SELECT * FROM maintenance_items WHERE id = ?').get(id)
  if (!item) return res.status(404).json({ error: 'Item not found' })

  db.prepare(`
    UPDATE maintenance_items
    SET last_mileage = ?, last_date = ?, notes = ?
    WHERE id = ?
  `).run(
    last_mileage != null ? Math.floor(last_mileage) : item.last_mileage,
    last_date !== undefined ? last_date : item.last_date,
    notes !== undefined ? notes : item.notes,
    id
  )

  const vehicle = db.prepare('SELECT current_mileage FROM vehicle_info WHERE id = 1').get()
  const updated = db.prepare('SELECT * FROM maintenance_items WHERE id = ?').get(id)
  res.json({ ...updated, ...computeStatus(updated, vehicle.current_mileage) })
})

router.get('/dashboard', (req, res) => {
  const vehicle = db.prepare('SELECT * FROM vehicle_info WHERE id = 1').get()
  const items = db.prepare('SELECT * FROM maintenance_items').all()

  const enriched = items.map(item => ({
    ...item,
    ...computeStatus(item, vehicle.current_mileage),
  }))

  const alerts = enriched.filter(i => i.status === 'overdue' || i.status === 'urgent')
  const upcoming = enriched
    .filter(i => i.status !== 'ok' || (i.nextMileage && i.nextMileage - vehicle.current_mileage < 5000))
    .sort((a, b) => {
      const priority = { overdue: 0, urgent: 1, upcoming: 2, ok: 3 }
      return priority[a.status] - priority[b.status] || (a.milesUntilDue || 9999) - (b.milesUntilDue || 9999)
    })
    .slice(0, 6)

  const recentServices = db.prepare(`
    SELECT * FROM service_records ORDER BY date DESC, mileage DESC LIMIT 5
  `).all()

  const totalSpent = db.prepare('SELECT COALESCE(SUM(cost), 0) as total FROM service_records').get().total
  const serviceCount = db.prepare('SELECT COUNT(*) as count FROM service_records').get().count

  res.json({ vehicle, alerts, upcoming, recentServices, totalSpent, serviceCount })
})

module.exports = router
