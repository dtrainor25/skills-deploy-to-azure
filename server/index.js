const express = require('express')
const cors = require('cors')
const path = require('path')

const vehicleRoutes = require('./routes/vehicle')
const servicesRoutes = require('./routes/services')
const maintenanceRoutes = require('./routes/maintenance')

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json())

app.use('/api/vehicle', vehicleRoutes)
app.use('/api/services', servicesRoutes)
app.use('/api/maintenance', maintenanceRoutes)

// Serve React build in production
const clientDist = path.join(__dirname, '../client/dist')
app.use(express.static(clientDist))
app.get('*', (req, res) => {
  res.sendFile(path.join(clientDist, 'index.html'))
})

app.listen(PORT, () => {
  console.log(`Maintenance tracker server running on http://localhost:${PORT}`)
})
