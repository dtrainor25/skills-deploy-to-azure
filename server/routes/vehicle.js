const express = require('express')
const db = require('../db')

const router = express.Router()

router.get('/', (req, res) => {
  const vehicle = db.prepare('SELECT * FROM vehicle_info WHERE id = 1').get()
  res.json(vehicle)
})

router.put('/', (req, res) => {
  const { current_mileage } = req.body
  if (!current_mileage || isNaN(current_mileage) || current_mileage < 0) {
    return res.status(400).json({ error: 'Valid mileage is required' })
  }
  db.prepare(`
    UPDATE vehicle_info
    SET current_mileage = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = 1
  `).run(Math.floor(current_mileage))
  res.json(db.prepare('SELECT * FROM vehicle_info WHERE id = 1').get())
})

module.exports = router
