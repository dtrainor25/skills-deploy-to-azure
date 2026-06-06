import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import ServiceHistory from './pages/ServiceHistory'
import AddService from './pages/AddService'
import MaintenanceSchedule from './pages/MaintenanceSchedule'

export default function App () {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen">
        <Navbar />
        <main className="flex-1 lg:ml-64 pt-14 lg:pt-0 min-h-screen bg-slate-100">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/history" element={<ServiceHistory />} />
              <Route path="/add" element={<AddService />} />
              <Route path="/schedule" element={<MaintenanceSchedule />} />
            </Routes>
          </div>
        </main>
      </div>
    </BrowserRouter>
  )
}
