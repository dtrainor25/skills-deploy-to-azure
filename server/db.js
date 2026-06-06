const Database = require('better-sqlite3')
const path = require('path')

const db = new Database(path.join(__dirname, 'maintenance.db'))

db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

db.exec(`
  CREATE TABLE IF NOT EXISTS vehicle_info (
    id INTEGER PRIMARY KEY,
    make TEXT DEFAULT 'Volvo',
    model TEXT DEFAULT 'XC60',
    year INTEGER DEFAULT 2021,
    trim TEXT DEFAULT 'T8 Recharge',
    current_mileage INTEGER DEFAULT 56000,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS service_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    mileage INTEGER NOT NULL,
    service_type TEXT NOT NULL,
    cost REAL DEFAULT 0,
    shop_name TEXT DEFAULT '',
    notes TEXT DEFAULT '',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS maintenance_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    interval_miles INTEGER,
    interval_months INTEGER,
    last_mileage INTEGER,
    last_date TEXT,
    notes TEXT DEFAULT '',
    is_phev_specific INTEGER DEFAULT 0
  );
`)

function seed () {
  const vehicleCount = db.prepare('SELECT COUNT(*) as count FROM vehicle_info').get()
  if (vehicleCount.count === 0) {
    db.prepare('INSERT INTO vehicle_info (id, current_mileage) VALUES (1, 56000)').run()
  }

  const maintenanceCount = db.prepare('SELECT COUNT(*) as count FROM maintenance_items').get()
  if (maintenanceCount.count === 0) {
    const insertItem = db.prepare(`
      INSERT INTO maintenance_items (name, category, interval_miles, interval_months, last_mileage, last_date, notes, is_phev_specific)
      VALUES (@name, @category, @interval_miles, @interval_months, @last_mileage, @last_date, @notes, @is_phev_specific)
    `)

    const items = [
      { name: 'Engine Oil & Filter', category: 'Engine', interval_miles: 10000, interval_months: 12, last_mileage: 55000, last_date: '2025-10-18', notes: 'Full synthetic 0W-20 Volvo spec', is_phev_specific: 0 },
      { name: 'Cabin Air Filter', category: 'Filters', interval_miles: 15000, interval_months: 12, last_mileage: 45000, last_date: '2024-10-15', notes: '', is_phev_specific: 0 },
      { name: 'Engine Air Filter', category: 'Filters', interval_miles: 30000, interval_months: 24, last_mileage: 30000, last_date: '2023-10-08', notes: '', is_phev_specific: 0 },
      { name: 'Tire Rotation', category: 'Tires', interval_miles: 7500, interval_months: 6, last_mileage: 52500, last_date: '2025-04-02', notes: '', is_phev_specific: 0 },
      { name: 'Wheel Alignment', category: 'Tires', interval_miles: 25000, interval_months: null, last_mileage: 30000, last_date: '2023-10-08', notes: 'Check if hitting potholes', is_phev_specific: 0 },
      { name: 'Brake Fluid Flush', category: 'Brakes', interval_miles: null, interval_months: 24, last_mileage: 42000, last_date: '2024-07-12', notes: 'DOT 4 LV fluid', is_phev_specific: 0 },
      { name: 'Brake Pads Inspection', category: 'Brakes', interval_miles: 10000, interval_months: 12, last_mileage: 55000, last_date: '2025-10-18', notes: 'Fronts ~35%, rears ~40% — monitor', is_phev_specific: 0 },
      { name: 'Spark Plugs (Iridium)', category: 'Engine', interval_miles: 60000, interval_months: null, last_mileage: null, last_date: null, notes: 'Volvo OEM iridium plugs', is_phev_specific: 0 },
      { name: 'Drive Belt Inspection', category: 'Engine', interval_miles: 60000, interval_months: null, last_mileage: null, last_date: null, notes: '', is_phev_specific: 0 },
      { name: 'Coolant Flush', category: 'Cooling', interval_miles: 150000, interval_months: 60, last_mileage: null, last_date: null, notes: 'Coolant life is ~5 years or 150k miles', is_phev_specific: 0 },
      { name: 'Automatic Transmission Fluid', category: 'Drivetrain', interval_miles: 52500, interval_months: null, last_mileage: null, last_date: null, notes: 'Aisin 8-speed automatic', is_phev_specific: 0 },
      { name: 'Haldex AWD Fluid', category: 'Drivetrain', interval_miles: 37500, interval_months: null, last_mileage: null, last_date: null, notes: 'Haldex coupling fluid — critical for AWD', is_phev_specific: 0 },
      { name: 'Rear Differential Fluid', category: 'Drivetrain', interval_miles: 37500, interval_months: null, last_mileage: null, last_date: null, notes: '', is_phev_specific: 0 },
      { name: 'Wiper Blades', category: 'Exterior', interval_miles: null, interval_months: 12, last_mileage: 45000, last_date: '2024-10-15', notes: 'Front and rear', is_phev_specific: 0 },
      { name: '12V Battery Test', category: 'Electrical', interval_miles: null, interval_months: 12, last_mileage: 55000, last_date: '2025-10-18', notes: 'Replace every 3–5 years', is_phev_specific: 0 },
      { name: 'Multi-Point Inspection', category: 'General', interval_miles: 10000, interval_months: 12, last_mileage: 55000, last_date: '2025-10-18', notes: '', is_phev_specific: 0 },
      { name: 'HV Battery Inspection', category: 'PHEV System', interval_miles: null, interval_months: 12, last_mileage: 55000, last_date: '2025-10-18', notes: 'PHV battery health diagnostic — 94%', is_phev_specific: 1 },
      { name: 'Charge Port & Cable', category: 'PHEV System', interval_miles: null, interval_months: 12, last_mileage: 55000, last_date: '2025-10-18', notes: 'Inspect port, cable, and connectors', is_phev_specific: 1 },
      { name: 'Electric Motor Coolant', category: 'PHEV System', interval_miles: null, interval_months: 60, last_mileage: null, last_date: null, notes: 'PHV electric motor cooling loop fluid', is_phev_specific: 1 },
      { name: 'AC / HVAC Service', category: 'HVAC', interval_miles: null, interval_months: 24, last_mileage: null, last_date: null, notes: 'Refrigerant level and system check', is_phev_specific: 0 },
    ]

    const insertMany = db.transaction((rows) => {
      for (const row of rows) insertItem.run(row)
    })
    insertMany(items)
  }

  const serviceCount = db.prepare('SELECT COUNT(*) as count FROM service_records').get()
  if (serviceCount.count === 0) {
    const insertService = db.prepare(`
      INSERT INTO service_records (date, mileage, service_type, cost, shop_name, notes)
      VALUES (@date, @mileage, @service_type, @cost, @shop_name, @notes)
    `)

    const services = [
      { date: '2021-10-15', mileage: 1200, service_type: 'Multi-Point Inspection', cost: 0, shop_name: 'Volvo Cars Tysons Corner', notes: 'Pre-delivery inspection at purchase' },
      { date: '2022-04-10', mileage: 7500, service_type: 'Tire Rotation', cost: 45, shop_name: 'Volvo Cars Tysons Corner', notes: 'First tire rotation' },
      { date: '2022-10-22', mileage: 15000, service_type: 'Oil & Filter Change', cost: 189, shop_name: 'Volvo Cars Tysons Corner', notes: '15k service — full synthetic 0W-20' },
      { date: '2022-10-22', mileage: 15000, service_type: 'Tire Rotation', cost: 0, shop_name: 'Volvo Cars Tysons Corner', notes: 'Included with 15k service' },
      { date: '2022-10-22', mileage: 15000, service_type: 'Cabin Air Filter', cost: 89, shop_name: 'Volvo Cars Tysons Corner', notes: 'First cabin air filter replacement' },
      { date: '2022-10-22', mileage: 15000, service_type: 'Multi-Point Inspection', cost: 0, shop_name: 'Volvo Cars Tysons Corner', notes: '15k inspection — all items OK' },
      { date: '2023-04-15', mileage: 22500, service_type: 'Tire Rotation', cost: 45, shop_name: 'Jiffy Lube', notes: '' },
      { date: '2023-06-20', mileage: 25000, service_type: 'Brake Fluid Flush', cost: 225, shop_name: 'Volvo Cars Tysons Corner', notes: '2-year DOT 4 LV brake fluid service' },
      { date: '2023-10-08', mileage: 30000, service_type: 'Oil & Filter Change', cost: 195, shop_name: 'Volvo Cars Tysons Corner', notes: '30k service — synthetic 0W-20' },
      { date: '2023-10-08', mileage: 30000, service_type: 'Engine Air Filter', cost: 145, shop_name: 'Volvo Cars Tysons Corner', notes: 'First engine air filter replacement' },
      { date: '2023-10-08', mileage: 30000, service_type: 'Wheel Alignment', cost: 125, shop_name: 'Volvo Cars Tysons Corner', notes: 'Checked alignment — within spec' },
      { date: '2023-10-08', mileage: 30000, service_type: 'Tire Rotation', cost: 0, shop_name: 'Volvo Cars Tysons Corner', notes: 'Included with 30k service' },
      { date: '2023-10-08', mileage: 30000, service_type: 'Brake Pads Inspection', cost: 0, shop_name: 'Volvo Cars Tysons Corner', notes: 'Fronts 60%, rears 65% — no replacement needed' },
      { date: '2023-10-08', mileage: 30000, service_type: 'HV Battery Inspection', cost: 0, shop_name: 'Volvo Cars Tysons Corner', notes: 'PHV battery health 97% — excellent' },
      { date: '2023-10-08', mileage: 30000, service_type: 'Multi-Point Inspection', cost: 0, shop_name: 'Volvo Cars Tysons Corner', notes: '30k inspection complete' },
      { date: '2024-04-20', mileage: 37500, service_type: 'Tire Rotation', cost: 45, shop_name: 'Volvo Cars Tysons Corner', notes: '' },
      { date: '2024-07-12', mileage: 42000, service_type: 'Brake Fluid Flush', cost: 235, shop_name: 'Volvo Cars Tysons Corner', notes: '2-year DOT 4 LV brake fluid service' },
      { date: '2024-10-15', mileage: 45000, service_type: 'Oil & Filter Change', cost: 199, shop_name: 'Volvo Cars Tysons Corner', notes: '45k service' },
      { date: '2024-10-15', mileage: 45000, service_type: 'Cabin Air Filter', cost: 95, shop_name: 'Volvo Cars Tysons Corner', notes: 'Second cabin air filter replacement' },
      { date: '2024-10-15', mileage: 45000, service_type: 'Tire Rotation', cost: 0, shop_name: 'Volvo Cars Tysons Corner', notes: 'Included with 45k service' },
      { date: '2024-10-15', mileage: 45000, service_type: 'Wiper Blades', cost: 65, shop_name: 'Volvo Cars Tysons Corner', notes: 'Front and rear replaced' },
      { date: '2024-10-15', mileage: 45000, service_type: 'Multi-Point Inspection', cost: 0, shop_name: 'Volvo Cars Tysons Corner', notes: 'Brake pads fronts 45%, rears 50%' },
      { date: '2025-04-02', mileage: 52500, service_type: 'Tire Rotation', cost: 20, shop_name: 'Costco Tire Center', notes: 'Free rotation with Costco membership' },
      { date: '2025-10-18', mileage: 55000, service_type: 'Oil & Filter Change', cost: 205, shop_name: 'Volvo Cars Tysons Corner', notes: '55k service — synthetic 0W-20' },
      { date: '2025-10-18', mileage: 55000, service_type: 'Brake Pads Inspection', cost: 0, shop_name: 'Volvo Cars Tysons Corner', notes: 'Fronts ~35%, rears ~40% — monitor closely' },
      { date: '2025-10-18', mileage: 55000, service_type: 'HV Battery Inspection', cost: 0, shop_name: 'Volvo Cars Tysons Corner', notes: 'PHV battery health 94% — good' },
      { date: '2025-10-18', mileage: 55000, service_type: '12V Battery Test', cost: 0, shop_name: 'Volvo Cars Tysons Corner', notes: 'Battery tests good, CCA normal' },
      { date: '2025-10-18', mileage: 55000, service_type: 'Multi-Point Inspection', cost: 0, shop_name: 'Volvo Cars Tysons Corner', notes: '55k inspection complete' },
    ]

    const insertAll = db.transaction((rows) => {
      for (const row of rows) insertService.run(row)
    })
    insertAll(services)
  }
}

seed()

module.exports = db
