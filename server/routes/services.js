const express = require('express')
const db = require('../db')

const router = express.Router()

router.get('/', (req, res) => {
  const rows = db.prepare(`
    SELECT * FROM service_records ORDER BY date DESC, mileage DESC
  `).all()
  res.json(rows)
})

router.post('/', (req, res) => {
  const records = Array.isArray(req.body) ? req.body : [req.body]
  const insert = db.prepare(`
    INSERT INTO service_records (date, mileage, service_type, cost, shop_name, notes)
    VALUES (@date, @mileage, @service_type, @cost, @shop_name, @notes)
  `)

  const errors = []
  const inserted = []

  const insertAll = db.transaction((rows) => {
    for (const row of rows) {
      if (!row.date || !row.mileage || !row.service_type) {
        errors.push({ row, error: 'date, mileage, and service_type are required' })
        continue
      }
      const result = insert.run({
        date: row.date,
        mileage: Math.floor(row.mileage),
        service_type: row.service_type,
        cost: parseFloat(row.cost) || 0,
        shop_name: row.shop_name || '',
        notes: row.notes || '',
      })
      inserted.push({ id: result.lastInsertRowid, ...row })
    }
  })

  insertAll(records)

  if (errors.length && !inserted.length) {
    return res.status(400).json({ errors })
  }

  const vehicle = db.prepare('SELECT current_mileage FROM vehicle_info WHERE id = 1').get()
  const maxMileage = Math.max(...inserted.map(r => r.mileage))
  if (maxMileage > vehicle.current_mileage) {
    db.prepare('UPDATE vehicle_info SET current_mileage = ?, updated_at = CURRENT_TIMESTAMP WHERE id = 1').run(maxMileage)
  }

  res.status(201).json({ inserted, errors })
})

router.delete('/:id', (req, res) => {
  const { id } = req.params
  const result = db.prepare('DELETE FROM service_records WHERE id = ?').run(id)
  if (result.changes === 0) {
    return res.status(404).json({ error: 'Record not found' })
  }
  res.json({ success: true })
})

module.exports = router
