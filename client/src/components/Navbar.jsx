import React, { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Car, LayoutDashboard, ClipboardList, PlusCircle, Calendar, Menu, X } from 'lucide-react'

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { to: '/history', label: 'Service History', icon: ClipboardList },
  { to: '/add', label: 'Add Service', icon: PlusCircle },
  { to: '/schedule', label: 'Maintenance Schedule', icon: Calendar },
]

export default function Navbar () {
  const [mobileOpen, setMobileOpen] = useState(false)

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-blue-700 text-white'
        : 'text-slate-300 hover:bg-slate-700 hover:text-white'
    }`

  return (
    <>
      {/* Sidebar — desktop */}
      <aside className="hidden lg:flex flex-col w-64 min-h-screen bg-slate-900 text-white fixed left-0 top-0 bottom-0 z-30">
        <div className="p-6 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0">
              <Car size={18} className="text-white" />
            </div>
            <div>
              <div className="text-xs text-slate-400 font-medium tracking-wider uppercase">2021 Volvo</div>
              <div className="text-sm font-semibold leading-tight">XC60 T8 Recharge</div>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(item => (
            <NavLink key={item.to} to={item.to} end={item.exact} className={linkClass}>
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-700 text-xs text-slate-500 text-center">
          Personal Maintenance Log
        </div>
      </aside>

      {/* Top bar — mobile */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-30 bg-slate-900 text-white flex items-center justify-between px-4 h-14 shadow">
        <div className="flex items-center gap-2">
          <Car size={18} className="text-blue-400" />
          <span className="text-sm font-semibold">XC60 T8 Tracker</span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-1.5 rounded-md hover:bg-slate-700 transition-colors"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-20 bg-black/50"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="w-64 min-h-full bg-slate-900 text-white"
            onClick={e => e.stopPropagation()}
          >
            <div className="p-6 pt-16 border-b border-slate-700">
              <div className="text-xs text-slate-400 font-medium tracking-wider uppercase">2021 Volvo</div>
              <div className="text-sm font-semibold">XC60 T8 Recharge</div>
            </div>
            <nav className="p-4 space-y-1">
              {navItems.map(item => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.exact}
                  className={linkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  <item.icon size={18} />
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </aside>
        </div>
      )}
    </>
  )
}
